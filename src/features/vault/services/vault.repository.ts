import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/db/client";
import { measurementNameKey } from "@/constants/custom-measurements";
import { customMeasurementTypes, exercises, measurements, measurementSessions, sets, workoutExercises, workouts } from "@/db/models";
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
      format: "repstack", version: 10, exportedAt: iso(Date.now()), exercises: catalogue, workouts: records,
      customTypes: tx.select().from(customMeasurementTypes).all().map((item) => ({
        id: item.id, name: item.name, unit: item.unit, archived: item.archived, unitLocked: item.unitLocked,
        createdAt: iso(item.createdAt), updatedAt: iso(item.updatedAt),
      })),
      sessions: tx.select().from(measurementSessions).all().map((session) => ({
        id: session.id, measuredAt: iso(session.measuredAt), notes: session.notes,
        createdAt: iso(session.createdAt), updatedAt: iso(session.updatedAt),
      })),
      measurements: tx.select().from(measurements).all().map((item) => {
        if (!item.portableId) throw new Error("A measurement is missing its portable identifier.");
        return { id: item.portableId, sessionId: item.sessionId, customTypeId: item.customTypeId, type: item.type,
          value: item.type === "custom" ? item.value : portableMeasurementValue(item.type, item.value),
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
      tx.delete(measurementSessions).run();
      tx.delete(customMeasurementTypes).run();
      tx.delete(exercises).where(eq(exercises.isCustom, true)).run();
      tx.update(exercises).set({ favorite: false, hidden: false }).run();
    }
    let addedWorkouts = 0;
    let addedMeasurements = 0;
    let addedSessions = 0;
    let addedCustomTypes = 0;
    for (const custom of data.customTypes) {
      const existing = tx.select().from(customMeasurementTypes).where(eq(customMeasurementTypes.id, custom.id)).get();
      if (existing) {
        if (existing.unit !== custom.unit) throw new Error("A custom type identifier has conflicting units.");
        if (custom.unitLocked && !existing.unitLocked) tx.update(customMeasurementTypes).set({ unitLocked: true })
          .where(eq(customMeasurementTypes.id, custom.id)).run();
        continue;
      }
      const nameKey = measurementNameKey(custom.name);
      if (tx.select().from(customMeasurementTypes).where(eq(customMeasurementTypes.nameKey, nameKey)).get()) {
        throw new Error("A custom type name already belongs to another identifier.");
      }
      tx.insert(customMeasurementTypes).values({ id: custom.id, name: custom.name, nameKey, unit: custom.unit,
        archived: custom.archived, unitLocked: custom.unitLocked, createdAt: new Date(custom.createdAt),
        updatedAt: new Date(custom.updatedAt) }).run();
      addedCustomTypes++;
    }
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
    const skippedSessions = new Set<string>();
    for (const session of data.sessions) {
      if (tx.select({ id: measurementSessions.id }).from(measurementSessions).where(eq(measurementSessions.id, session.id)).get()) {
        skippedSessions.add(session.id);
        continue;
      }
      tx.insert(measurementSessions).values({ id: session.id, measuredAt: new Date(session.measuredAt), notes: session.notes,
        createdAt: new Date(session.createdAt), updatedAt: new Date(session.updatedAt) }).run();
      addedSessions++;
    }
    for (const item of data.measurements) {
      if (item.sessionId && skippedSessions.has(item.sessionId)) continue;
      if (item.sessionId && tx.select({ id: measurements.id }).from(measurements).where(eq(measurements.portableId, item.id)).get()) {
        throw new Error("A measurement identifier already belongs to another session.");
      }
      const result = tx.insert(measurements).values({ portableId: item.id, sessionId: item.sessionId,
        customTypeId: item.customTypeId, type: item.type,
        value: item.type === "custom" ? item.value : localMeasurementValue(item.type, item.value), measuredAt: new Date(item.measuredAt),
        createdAt: new Date(item.createdAt) }).onConflictDoNothing({ target: measurements.portableId }).run();
      addedMeasurements += result.changes;
    }
    if (mode === "replace" && data.settings) savePreferences(data.settings);
    return { addedWorkouts, addedMeasurements, addedSessions, addedCustomTypes };
  }, { behavior: "immediate" });
}
