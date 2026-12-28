import { and, desc, eq, isNull } from "drizzle-orm";

import { db } from "@/db/client";
import { sets, workoutExercises, workouts } from "@/db/models";

export function getPreviousSets(exerciseId: string) {
  const latest = db.select({ entryId: workoutExercises.id, startedAt: workouts.startedAt })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workoutExercises.workoutId, workouts.id))
    .innerJoin(sets, eq(sets.workoutExerciseId, workoutExercises.id))
    .where(and(eq(workoutExercises.exerciseId, exerciseId), eq(workouts.status, "completed"),
      isNull(workouts.deletedAt), eq(sets.completed, true), isNull(sets.parentSetId)))
    .orderBy(desc(workouts.endedAt), desc(workouts.id), desc(workoutExercises.position)).get();
  if (!latest) return null;
  return {
    startedAt: latest.startedAt,
    sets: db.select().from(sets).where(and(eq(sets.workoutExerciseId, latest.entryId), eq(sets.completed, true), isNull(sets.parentSetId)))
      .orderBy(sets.position).all(),
  };
}
