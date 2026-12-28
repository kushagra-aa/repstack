import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/db/client";
import { exercises, measurements, sets, workoutExercises, workouts } from "@/db/models";
import { getPreferences, savePreferences } from "@/features/settings/services/settings.service";
import { localMeasurementValue, parsePortableData, portableMeasurementValue, type PortableData } from "./portable.schema";

const iso = (value: number | Date) => new Date(value).toISOString();

export function exportPortableData(): PortableData {
  return db.transaction((tx) => {
    const catalogue = tx.select().from(exercises).all();
    const completed = tx.select().from(workouts).where(and(eq(workouts.status, "completed"), isNull(workouts.deletedAt))).all();
    const records = completed.map((workout) => {
      if (workout.endedAt === null) throw new Error("A completed workout has no end time.");
      const entries = tx.select().from(workoutExercises).where(eq(workoutExercises.workoutId, workout.id))
        .orderBy(workoutExercises.position).all();
      return {
        id: workout.id, name: workout.name, startedAt: iso(workout.startedAt), endedAt: iso(workout.endedAt),
        createdAt: iso(workout.createdAt), updatedAt: iso(workout.updatedAt),
        entries: entries.map((entry) => ({
          id: entry.id, exerciseId: entry.exerciseId, supersetId: entry.supersetId,
          createdAt: iso(entry.createdAt), updatedAt: iso(entry.updatedAt),
          sets: tx.select().from(sets).where(eq(sets.workoutExerciseId, entry.id)).orderBy(sets.position).all()
            .map((set) => ({ id: set.id, parentSetId: set.parentSetId, weightKg: set.weightKg, reps: set.reps, completed: set.completed,
              createdAt: iso(set.createdAt), updatedAt: iso(set.updatedAt) })),
        })),
      };
    });
    return parsePortableData({
      format: "repstack", version: 2, exportedAt: iso(Date.now()), exercises: catalogue, workouts: records,
      measurements: tx.select().from(measurements).all().map((item) => {
        if (!item.portableId) throw new Error("A measurement is missing its portable identifier.");
        return { id: item.portableId, type: item.type, value: portableMeasurementValue(item.type, item.value),
          measuredAt: iso(item.measuredAt), createdAt: iso(item.createdAt) };
      }),
      settings: getPreferences(),
    });
  });
}

export function importPortableData(input: unknown, mode: "merge" | "replace") {
  const data = parsePortableData(input);
  return db.transaction((tx) => {
    if (mode === "replace") {
      if (tx.select().from(workouts).where(eq(workouts.status, "active")).get()) {
        throw new Error("Finish or discard the active workout before replacement.");
      }
      const entries = tx.select().from(workoutExercises).all();
      for (const entry of entries) tx.delete(sets).where(eq(sets.workoutExerciseId, entry.id)).run();
      tx.delete(workoutExercises).run();
      tx.delete(workouts).run();
      tx.delete(measurements).run();
      tx.delete(exercises).where(eq(exercises.isCustom, true)).run();
      tx.update(exercises).set({ favorite: false, hidden: false }).run();
    }
    let addedWorkouts = 0;
    let addedMeasurements = 0;
    for (const exercise of data.exercises) {
      tx.insert(exercises).values(exercise).onConflictDoNothing({ target: exercises.id }).run();
      if (mode === "replace") {
        tx.update(exercises).set({ favorite: exercise.favorite, hidden: exercise.hidden })
          .where(eq(exercises.id, exercise.id)).run();
      }
    }
    for (const workout of data.workouts) {
      if (tx.select({ id: workouts.id }).from(workouts).where(eq(workouts.id, workout.id)).get()) continue;
      for (const groupId of new Set(workout.entries.flatMap((entry) => entry.supersetId ? [entry.supersetId] : []))) {
        if (tx.select({ id: workoutExercises.id }).from(workoutExercises).where(eq(workoutExercises.supersetId, groupId)).get()) {
          throw new Error("A superset identifier already belongs to another workout.");
        }
      }
      tx.insert(workouts).values({ id: workout.id, name: workout.name, status: "completed",
        startedAt: Date.parse(workout.startedAt), endedAt: Date.parse(workout.endedAt),
        createdAt: Date.parse(workout.createdAt), updatedAt: Date.parse(workout.updatedAt) }).run();
      for (const [position, entry] of workout.entries.entries()) {
        tx.insert(workoutExercises).values({ id: entry.id, workoutId: workout.id, exerciseId: entry.exerciseId, supersetId: entry.supersetId,
          position, createdAt: Date.parse(entry.createdAt), updatedAt: Date.parse(entry.updatedAt) }).run();
        const orderedSets = [...entry.sets.filter((set) => !set.parentSetId), ...entry.sets.filter((set) => !!set.parentSetId)];
        for (const set of orderedSets) {
          tx.insert(sets).values({ id: set.id, workoutExerciseId: entry.id, position: entry.sets.indexOf(set), parentSetId: set.parentSetId,
            weightKg: set.weightKg, reps: set.reps, completed: set.completed,
            createdAt: Date.parse(set.createdAt), updatedAt: Date.parse(set.updatedAt) }).run();
        }
      }
      addedWorkouts++;
    }
    for (const item of data.measurements) {
      const result = tx.insert(measurements).values({ portableId: item.id, type: item.type,
        value: localMeasurementValue(item.type, item.value), measuredAt: new Date(item.measuredAt),
        createdAt: new Date(item.createdAt) }).onConflictDoNothing({ target: measurements.portableId }).run();
      addedMeasurements += result.changes;
    }
    if (mode === "replace" && data.settings) savePreferences(data.settings);
    return { addedWorkouts, addedMeasurements };
  }, { behavior: "immediate" });
}
