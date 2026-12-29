import { and, eq, gte, isNotNull, isNull, lt } from "drizzle-orm";

import { db } from "@/db/client";
import { exercises, sets, workoutExercises, workouts } from "@/db/models";

import { workoutSummary, type DateRange, type ReportingSet } from "./reporting.metrics";

export function getReportingSets(range?: DateRange): ReportingSet[] {
  const rows = db.select({
    workoutId: workouts.id, workoutName: workouts.name, startedAt: workouts.startedAt, endedAt: workouts.endedAt,
    exerciseId: exercises.id, exerciseName: exercises.name, setId: sets.id, parentSetId: sets.parentSetId,
    weightKg: sets.weightKg, reps: sets.reps,
  }).from(sets)
    .innerJoin(workoutExercises, eq(sets.workoutExerciseId, workoutExercises.id))
    .innerJoin(workouts, eq(workoutExercises.workoutId, workouts.id))
    .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(and(eq(workouts.status, "completed"), isNull(workouts.deletedAt), eq(sets.completed, true),
      isNotNull(workouts.endedAt), isNotNull(sets.weightKg), isNotNull(sets.reps),
      range ? gte(workouts.startedAt, range.start) : undefined,
      range ? lt(workouts.startedAt, range.endExclusive) : undefined)).all();
  return rows.flatMap((row) => row.endedAt !== null && row.weightKg !== null && row.reps !== null
    ? [{ ...row, endedAt: row.endedAt, weightKg: row.weightKg, reps: row.reps }] : []);
}

export function getWorkoutSummary(range?: DateRange) {
  return workoutSummary(getReportingSets(range));
}
