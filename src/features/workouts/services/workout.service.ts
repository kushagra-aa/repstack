import { z } from "zod";

import { saveWorkoutHistory, type HistoryDraft } from "../repositories/history.repository";
import { updateSet } from "../repositories/workout.repository";
import { validSupersets } from "./supersets";
import { validDropSets } from "./drop-sets";

const setValues = z.object({
  weightKg: z.number().finite().nonnegative().nullable(),
  reps: z.number().int().positive().max(Number.MAX_SAFE_INTEGER).nullable(),
  completed: z.boolean(),
}).refine((value) => !value.completed || (value.weightKg !== null && value.reps !== null),
  "Enter weight and repetitions before completing the set.");

export function saveSet(workoutId: string, entryId: string, setId: string,
  values: z.input<typeof setValues>) {
  updateSet(workoutId, entryId, setId, setValues.parse(values));
}

const historySchema = z.object({
  name: z.string().trim().min(1, "Enter a workout name.").max(120),
  startedAt: z.number().int().nonnegative(),
  endedAt: z.number().int().nonnegative(),
  entries: z.array(z.object({
    id: z.string(), exerciseId: z.string(), name: z.string(), supersetId: z.string().nullable().optional(),
    sets: z.array(setValues.extend({ id: z.string(), parentSetId: z.string().nullable().optional() })),
  })),
}).refine((value) => value.endedAt >= value.startedAt, "End must be at or after start.")
  .refine((value) => validSupersets(value.entries), "Each superset needs two different exercises.")
  .refine((value) => value.entries.every((entry) => validDropSets(entry.sets)),
    "Each drop needs a completed parent before it can be completed.")
  .refine((value) => value.entries.some((entry) => entry.sets.some((set) => set.completed)),
    "Keep at least one completed set.");

export function saveHistory(id: string, draft: HistoryDraft) {
  const result = historySchema.safeParse(draft);
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Check the workout values.");
  saveWorkoutHistory(id, result.data);
}
