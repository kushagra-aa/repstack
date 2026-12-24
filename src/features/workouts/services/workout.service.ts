import { z } from "zod";

import { updateSet } from "../repositories/workout.repository";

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
