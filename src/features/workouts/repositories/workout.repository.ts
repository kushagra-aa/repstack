import { and, eq, sql } from "drizzle-orm";

import { readStarterCatalogue } from "@/features/exercises/catalogue";
import { db } from "@/db/client";
import { exercises, restTimers, sets, workoutExercises, workouts } from "@/db/models";
import { getPreviousSets } from "./previous.repository";
import { getPreferences } from "@/features/settings/services/settings.service";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

// SQLite supplies randomness on every supported platform without a native dependency.
export function newId(tx: Transaction): string {
  const row = tx.get<{ id: string }>(sql`select lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) || '-8' || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6))) as id`);
  if (!row?.id) throw new Error("Could not generate an identifier.");
  return row.id;
}

export function seedExercises() {
  const catalogue = readStarterCatalogue();
  db.transaction((tx) => {
    for (const item of catalogue.exercises) {
      tx.insert(exercises).values({ ...item, catalogueVersion: catalogue.version })
        .onConflictDoUpdate({
          target: exercises.id,
          set: { name: item.name, muscle: item.muscle, equipment: item.equipment,
            trackingType: item.trackingType, catalogueVersion: catalogue.version },
          setWhere: sql`${exercises.isCustom} = 0 and ${exercises.catalogueVersion} < ${catalogue.version}`,
        }).run();
    }
  });
}

export function getCatalogue() {
  return db.select().from(exercises).orderBy(exercises.name).all();
}

export function getActiveWorkout() {
  const workout = db.select().from(workouts).where(eq(workouts.status, "active")).get();
  if (!workout) return null;
  const entries = db.select({ entry: workoutExercises, exercise: exercises })
    .from(workoutExercises).innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(eq(workoutExercises.workoutId, workout.id)).orderBy(workoutExercises.position).all();
  return {
    ...workout,
    entries: entries.map(({ entry, exercise }) => ({
      ...entry, exercise, previous: getPreviousSets(exercise.id),
      sets: db.select().from(sets).where(eq(sets.workoutExerciseId, entry.id)).orderBy(sets.position).all(),
    })),
  };
}

function requireActive(tx: Transaction, workoutId: string) {
  const workout = tx.select().from(workouts).where(and(eq(workouts.id, workoutId), eq(workouts.status, "active"))).get();
  if (!workout) throw new Error("This workout is no longer active.");
  return workout;
}

function requireEntry(tx: Transaction, workoutId: string, entryId: string) {
  requireActive(tx, workoutId);
  const entry = tx.select().from(workoutExercises)
    .where(and(eq(workoutExercises.id, entryId), eq(workoutExercises.workoutId, workoutId))).get();
  if (!entry) throw new Error("Exercise is no longer in this workout.");
  return entry;
}

function touch(tx: Transaction, workoutId: string) {
  tx.update(workouts).set({ updatedAt: Date.now() }).where(eq(workouts.id, workoutId)).run();
}

export function startWorkout() {
  return db.transaction((tx) => {
    const active = tx.select().from(workouts).where(eq(workouts.status, "active")).get();
    if (active) return active.id;
    const id = newId(tx);
    const now = Date.now();
    const date = new Date(now);
    const name = `Workout · ${date.toLocaleDateString()}`;
    tx.insert(workouts).values({ id, name, status: "active", startedAt: now, createdAt: now, updatedAt: now }).run();
    return id;
  }, { behavior: "immediate" });
}

export function addExercise(workoutId: string, exerciseId: string) {
  db.transaction((tx) => {
    requireActive(tx, workoutId);
    const exercise = tx.select().from(exercises).where(eq(exercises.id, exerciseId)).get();
    if (!exercise) throw new Error("Exercise was not found.");
    const last = tx.select().from(workoutExercises).where(eq(workoutExercises.workoutId, workoutId))
      .orderBy(sql`${workoutExercises.position} desc`).get();
    const id = newId(tx);
    const now = Date.now();
    const previous = getPreferences().prefill ? getPreviousSets(exerciseId)?.sets[0] : null;
    tx.insert(workoutExercises).values({ id, workoutId, exerciseId, position: (last?.position ?? -1) + 1, createdAt: now, updatedAt: now }).run();
    tx.insert(sets).values({ id: newId(tx), workoutExerciseId: id, position: 0,
      weightKg: previous?.weightKg ?? null, reps: previous?.reps ?? null, createdAt: now, updatedAt: now }).run();
    touch(tx, workoutId);
  }, { behavior: "immediate" });
}

export function addSet(workoutId: string, entryId: string) {
  db.transaction((tx) => {
    const entry = requireEntry(tx, workoutId, entryId);
    const last = tx.select().from(sets).where(eq(sets.workoutExerciseId, entryId))
      .orderBy(sql`${sets.position} desc`).get();
    const parents = tx.select().from(sets).where(eq(sets.workoutExerciseId, entryId)).orderBy(sets.position).all()
      .filter((set) => !set.parentSetId);
    const lastParent = parents[parents.length - 1];
    const count = parents.length;
    const previous = getPreferences().prefill ? getPreviousSets(entry.exerciseId)?.sets[count] : null;
    const now = Date.now();
    tx.insert(sets).values({ id: newId(tx), workoutExerciseId: entryId, position: (last?.position ?? -1) + 1,
      weightKg: previous?.weightKg ?? lastParent?.weightKg ?? null, reps: previous?.reps ?? lastParent?.reps ?? null, createdAt: now, updatedAt: now }).run();
    touch(tx, workoutId);
  }, { behavior: "immediate" });
}

export function addDropSet(workoutId: string, entryId: string, parentId: string) {
  db.transaction((tx) => {
    requireEntry(tx, workoutId, entryId);
    const parent = tx.select().from(sets).where(and(eq(sets.id, parentId), eq(sets.workoutExerciseId, entryId))).get();
    if (!parent || parent.parentSetId) throw new Error("Choose a normal set for the drop.");
    const last = tx.select().from(sets).where(eq(sets.workoutExerciseId, entryId))
      .orderBy(sql`${sets.position} desc`).get();
    const now = Date.now();
    tx.insert(sets).values({ id: newId(tx), workoutExerciseId: entryId, parentSetId: parentId,
      position: (last?.position ?? -1) + 1, weightKg: parent.weightKg, reps: null, createdAt: now, updatedAt: now }).run();
    touch(tx, workoutId);
  }, { behavior: "immediate" });
}

export function updateSet(workoutId: string, entryId: string, setId: string,
  values: { weightKg: number | null; reps: number | null; completed: boolean }) {
  db.transaction((tx) => {
    requireEntry(tx, workoutId, entryId);
    const current = tx.select().from(sets).where(and(eq(sets.id, setId), eq(sets.workoutExerciseId, entryId))).get();
    if (!current) throw new Error("Set was not found.");
    if (current.parentSetId && values.completed) {
      const parent = tx.select().from(sets).where(eq(sets.id, current.parentSetId)).get();
      if (!parent?.completed) throw new Error("Complete the parent set first.");
    }
    const result = tx.update(sets).set({ ...values, updatedAt: Date.now() })
      .where(and(eq(sets.id, setId), eq(sets.workoutExerciseId, entryId))).run();
    if (!result.changes) throw new Error("Set was not found.");
    if (!current.parentSetId && !values.completed) {
      tx.update(sets).set({ completed: false, updatedAt: Date.now() }).where(eq(sets.parentSetId, setId)).run();
    }
    touch(tx, workoutId);
  }, { behavior: "immediate" });
}

export function removeSet(workoutId: string, entryId: string, setId: string) {
  db.transaction((tx) => {
    requireEntry(tx, workoutId, entryId);
    const result = tx.delete(sets).where(and(eq(sets.id, setId), eq(sets.workoutExerciseId, entryId))).run();
    if (!result.changes) throw new Error("Set was not found.");
    touch(tx, workoutId);
  }, { behavior: "immediate" });
}

export function removeExercise(workoutId: string, entryId: string) {
  db.transaction((tx) => {
    const entry = requireEntry(tx, workoutId, entryId);
    if (entry.supersetId) tx.update(workoutExercises).set({ supersetId: null, updatedAt: Date.now() })
      .where(and(eq(workoutExercises.workoutId, workoutId), eq(workoutExercises.supersetId, entry.supersetId))).run();
    tx.delete(sets).where(eq(sets.workoutExerciseId, entryId)).run();
    tx.delete(workoutExercises).where(eq(workoutExercises.id, entryId)).run();
    touch(tx, workoutId);
  }, { behavior: "immediate" });
}

export function linkSuperset(workoutId: string, firstId: string, secondId: string) {
  db.transaction((tx) => {
    const first = requireEntry(tx, workoutId, firstId);
    const second = requireEntry(tx, workoutId, secondId);
    if (first.exerciseId === second.exerciseId || first.supersetId || second.supersetId) {
      throw new Error("Choose two different, unpaired exercises.");
    }
    const supersetId = newId(tx);
    tx.update(workoutExercises).set({ supersetId, updatedAt: Date.now() })
      .where(and(eq(workoutExercises.workoutId, workoutId), sql`${workoutExercises.id} in (${firstId}, ${secondId})`)).run();
    touch(tx, workoutId);
  }, { behavior: "immediate" });
}

export function unlinkSuperset(workoutId: string, entryId: string) {
  db.transaction((tx) => {
    const entry = requireEntry(tx, workoutId, entryId);
    if (!entry.supersetId) return;
    tx.update(workoutExercises).set({ supersetId: null, updatedAt: Date.now() })
      .where(and(eq(workoutExercises.workoutId, workoutId), eq(workoutExercises.supersetId, entry.supersetId))).run();
    touch(tx, workoutId);
  }, { behavior: "immediate" });
}

export function finishWorkout(workoutId: string, discard: boolean) {
  db.transaction((tx) => {
    requireActive(tx, workoutId);
    tx.delete(restTimers).where(eq(restTimers.workoutId, workoutId)).run();
    const now = Date.now();
    tx.update(workouts).set({ status: discard ? "discarded" : "completed", endedAt: now, updatedAt: now })
      .where(eq(workouts.id, workoutId)).run();
  }, { behavior: "immediate" });
}
