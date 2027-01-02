import { z } from "zod";

import { CUSTOM_MEASUREMENT_UNITS, measurementNameKey } from "@/constants/custom-measurements";
import { LEGACY_MEASUREMENT_TYPES, MEASUREMENT_LABELS, MEASUREMENT_TYPES } from "@/constants/measurements";
import { preferencesSchema } from "@/features/settings/services/preferences";
import { validSupersets } from "@/features/workouts/services/supersets";
import { validDropSets } from "@/features/workouts/services/drop-sets";

const id = z.string().uuid();
const instant = z.string().datetime().refine((value) => Number.isFinite(Date.parse(value)), "Invalid timestamp.");
const measurementInstant = instant.refine((value) => Date.parse(value) % 1000 === 0,
  "Measurement timestamps must use whole seconds.");
const setSchema = z.object({
  id, parentSetId: id.nullable().default(null), weightKg: z.number().finite().nonnegative().nullable(),
  reps: z.number().int().positive().max(Number.MAX_SAFE_INTEGER).nullable(), completed: z.boolean(),
  createdAt: instant, updatedAt: instant,
}).refine((set) => !set.completed || (set.weightKg !== null && set.reps !== null), "Completed sets need weight and reps.");

const exerciseSchema = z.object({ id, name: z.string().trim().min(1), muscle: z.string().trim().min(1),
  equipment: z.string().trim().min(1), trackingType: z.literal("weight_reps"), catalogueVersion: z.number().int().positive() });
const portableBase = z.object({
  format: z.literal("repstack"),
  exportedAt: instant,
  workouts: z.array(z.object({
    id, name: z.string().trim().min(1).max(120), startedAt: instant, endedAt: instant, createdAt: instant, updatedAt: instant,
    entries: z.array(z.object({ id, exerciseId: id, supersetId: id.nullable().default(null),
      createdAt: instant, updatedAt: instant, sets: z.array(setSchema) })),
  }).refine((workout) => Date.parse(workout.endedAt) >= Date.parse(workout.startedAt), "Workout ends before it starts.")
    .refine((workout) => workout.entries.some((entry) => entry.sets.some((set) => set.completed)), "Workout needs a completed set.")),
  measurements: z.array(z.object({
    id, type: z.enum(LEGACY_MEASUREMENT_TYPES), value: z.number().finite().positive(), measuredAt: measurementInstant, createdAt: measurementInstant,
  })),
  settings: preferencesSchema.optional(),
});
const legacySchema = z.union([
  portableBase.extend({ version: z.literal(1), exercises: z.array(exerciseSchema) }).transform((data) => ({
    ...data, version: 2 as const, workouts: data.workouts.map((workout) => ({
      ...workout, entries: workout.entries.map((entry) => ({ ...entry, supersetId: null,
        sets: entry.sets.map((set) => ({ ...set, parentSetId: null })) })),
    })), exercises: data.exercises.map((exercise) => ({
      ...exercise, isCustom: false, favorite: false, hidden: false,
    })),
  })),
  portableBase.extend({ version: z.literal(2), exercises: z.array(exerciseSchema.extend({
    isCustom: z.boolean(), favorite: z.boolean(), hidden: z.boolean(),
  })) }),
]);
const sessionSchema = z.object({
  id, measuredAt: measurementInstant, notes: z.string().max(1000).nullable(),
  createdAt: measurementInstant, updatedAt: measurementInstant,
});
const sessionFormat = portableBase.extend({
    version: z.literal(4), sessions: z.array(sessionSchema),
    exercises: z.array(exerciseSchema.extend({ isCustom: z.boolean(), favorite: z.boolean(), hidden: z.boolean() })),
    measurements: z.array(z.object({ id, type: z.enum(MEASUREMENT_TYPES), value: z.number().finite().positive(),
      measuredAt: measurementInstant, createdAt: measurementInstant, sessionId: id.nullable() })),
});
const previousFormats = z.union([
  legacySchema.transform((data) => ({
    ...data, version: 4 as const, sessions: [],
    measurements: data.measurements.map((item) => ({ ...item, sessionId: null as string | null })),
  })),
  sessionFormat.extend({
    version: z.literal(3),
    measurements: z.array(z.object({ id, type: z.enum(LEGACY_MEASUREMENT_TYPES), value: z.number().finite().positive(),
      measuredAt: measurementInstant, createdAt: measurementInstant, sessionId: id.nullable() })),
  }).transform((data) => ({ ...data, version: 4 as const })),
  sessionFormat,
]);
const customTypeSchema = z.object({
  id, name: z.string().trim().min(1).max(40), unit: z.enum(CUSTOM_MEASUREMENT_UNITS),
  archived: z.boolean(), unitLocked: z.boolean(), createdAt: measurementInstant, updatedAt: measurementInstant,
});
const versionFiveFormat = sessionFormat.extend({
  version: z.literal(5), customTypes: z.array(customTypeSchema),
  measurements: z.array(z.object({ id, type: z.enum([...MEASUREMENT_TYPES, "custom"]),
    customTypeId: id.nullable(), value: z.number().finite().positive(),
    measuredAt: measurementInstant, createdAt: measurementInstant, sessionId: id.nullable() })),
});
const currentFormat = versionFiveFormat.extend({ version: z.literal(10) });
const portableSchema = z.union([
  previousFormats.transform((data) => ({ ...data, version: 10 as const, customTypes: [],
    measurements: data.measurements.map((item) => ({ ...item, customTypeId: null as string | null })) })),
  versionFiveFormat.transform((data) => ({ ...data, version: 10 as const })),
  versionFiveFormat.extend({ version: z.literal(6) }).transform((data) => ({ ...data, version: 10 as const })),
  versionFiveFormat.extend({ version: z.literal(7) }).transform((data) => ({ ...data, version: 10 as const })),
  versionFiveFormat.extend({ version: z.literal(8) }).transform((data) => ({ ...data, version: 10 as const })),
  versionFiveFormat.extend({ version: z.literal(9) }).transform((data) => ({ ...data, version: 10 as const })),
  currentFormat,
]).superRefine((data, ctx) => {
  const unique = (ids: string[], path: string) => {
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", path: [path], message: `Duplicate IDs in ${path}.` });
  };
  unique(data.exercises.map((item) => item.id), "exercises");
  unique(data.workouts.map((item) => item.id), "workouts");
  unique(data.measurements.map((item) => item.id), "measurements");
  unique(data.sessions.map((item) => item.id), "sessions");
  unique(data.customTypes.map((item) => item.id), "customTypes");
  unique(data.customTypes.map((item) => measurementNameKey(item.name)), "custom type names");
  const customTypes = new Map(data.customTypes.map((item) => [item.id, item]));
  const builtinNames = new Set(Object.values(MEASUREMENT_LABELS).map(measurementNameKey));
  if (data.customTypes.some((item) => builtinNames.has(measurementNameKey(item.name)))) {
    ctx.addIssue({ code: "custom", path: ["customTypes"], message: "A custom name matches a built-in measurement." });
  }
  const sessions = new Map(data.sessions.map((session) => [session.id, session]));
  const sessionTypes = new Set<string>();
  const populatedSessions = new Set<string>();
  for (const item of data.measurements) {
    if (item.type === "custom") {
      const custom = item.customTypeId ? customTypes.get(item.customTypeId) : null;
      if (!custom || !item.sessionId || !custom.unitLocked || (custom.unit === "%" && item.value > 100) ||
        (custom.unit === "count" && !Number.isSafeInteger(item.value))) {
        ctx.addIssue({ code: "custom", path: ["measurements"], message: "Invalid custom measurement." });
      }
    } else if (item.customTypeId) {
      ctx.addIssue({ code: "custom", path: ["measurements"], message: "Built-in measurements cannot reference a custom type." });
    }
    if (!item.sessionId) continue;
    const session = sessions.get(item.sessionId);
    const key = `${item.sessionId}:${item.type === "custom" ? item.customTypeId : item.type}`;
    if (!session || Date.parse(session.measuredAt) !== Date.parse(item.measuredAt) || sessionTypes.has(key)) {
      ctx.addIssue({ code: "custom", path: ["measurements"], message: "Invalid measurement session relationship." });
    }
    sessionTypes.add(key);
    populatedSessions.add(item.sessionId);
  }
  if (data.sessions.some((session) => !populatedSessions.has(session.id))) {
    ctx.addIssue({ code: "custom", path: ["sessions"], message: "A measurement session needs at least one entry." });
  }
  const entries = data.workouts.flatMap((workout) => workout.entries);
  const groups = new Set<string>();
  for (const workout of data.workouts) {
    if (workout.entries.some((entry) => !validDropSets(entry.sets))) {
      ctx.addIssue({ code: "custom", path: ["workouts"], message: "Invalid drop set relationship." });
    }
    if (!validSupersets(workout.entries)) ctx.addIssue({ code: "custom", path: ["workouts"], message: "Invalid superset pair." });
    const ids = new Set(workout.entries.flatMap((entry) => entry.supersetId ? [entry.supersetId] : []));
    for (const id of ids) {
      if (groups.has(id)) ctx.addIssue({ code: "custom", path: ["workouts"], message: "Superset belongs to multiple workouts." });
      groups.add(id);
    }
  }
  unique(entries.map((entry) => entry.id), "entries");
  unique(entries.flatMap((entry) => entry.sets.map((set) => set.id)), "sets");
  const exerciseIds = new Set(data.exercises.map((exercise) => exercise.id));
  if (entries.some((entry) => !exerciseIds.has(entry.exerciseId))) {
    ctx.addIssue({ code: "custom", path: ["workouts"], message: "A workout references a missing exercise." });
  }
});

export type PortableData = z.infer<typeof portableSchema>;

export function parsePortableData(input: unknown): PortableData {
  const result = portableSchema.safeParse(input);
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Invalid RepStack file.");
  return result.data;
}

// Legacy chest and waist entries use inches locally. All portable circumferences use centimetres.
export function portableMeasurementValue(type: (typeof MEASUREMENT_TYPES)[number], value: number) {
  return type === "chest" || type === "waist" ? value * 2.54 : value;
}
export function localMeasurementValue(type: (typeof MEASUREMENT_TYPES)[number], value: number) {
  return type === "chest" || type === "waist" ? value / 2.54 : value;
}
