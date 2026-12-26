import { and, eq, isNotNull, isNull } from "drizzle-orm";

import { db } from "@/db/client";
import { exercises, sets, workoutExercises, workouts } from "@/db/models";
import { consistency, personalRecords } from "./progress.metrics";

export function getProgress(target: number, now = Date.now()) {
  const rows = db.select({
    workoutId: workouts.id, startedAt: workouts.startedAt, endedAt: workouts.endedAt,
    exerciseId: exercises.id, exerciseName: exercises.name, weightKg: sets.weightKg, reps: sets.reps,
  }).from(sets)
    .innerJoin(workoutExercises, eq(sets.workoutExerciseId, workoutExercises.id))
    .innerJoin(workouts, eq(workoutExercises.workoutId, workouts.id))
    .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(and(eq(workouts.status, "completed"), isNull(workouts.deletedAt), eq(sets.completed, true),
      isNotNull(sets.weightKg), isNotNull(sets.reps), isNotNull(workouts.endedAt))).all()
    .flatMap((row) => row.endedAt !== null && row.weightKg !== null && row.reps !== null ?
      [{ ...row, endedAt: row.endedAt, weightKg: row.weightKg, reps: row.reps }] : []);
  return { ...consistency(rows, target, now), ...personalRecords(rows) };
}
