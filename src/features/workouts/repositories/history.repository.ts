import { and, desc, eq, isNull, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { exercises, sets, workoutExercises, workouts } from "@/db/models";
import { newId } from "./workout.repository";

export function getWorkoutDetail(id: string) {
  const workout = db.select().from(workouts).where(and(eq(workouts.id, id), eq(workouts.status, "completed"),
    isNull(workouts.deletedAt))).get();
  if (!workout) return null;
  const entries = db.select({ entry: workoutExercises, exercise: exercises }).from(workoutExercises)
    .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
    .where(eq(workoutExercises.workoutId, id)).orderBy(workoutExercises.position).all();
  return { ...workout, entries: entries.map(({ entry, exercise }) => ({
    ...entry, exercise, sets: db.select().from(sets).where(eq(sets.workoutExerciseId, entry.id)).orderBy(sets.position).all(),
  })) };
}

export function listWorkoutHistory() {
  return db.select({
    workout: workouts,
    setCount: sql<number>`coalesce(sum(case when ${sets.completed} = 1 and ${sets.parentSetId} is null then 1 else 0 end), 0)`,
    reps: sql<number>`coalesce(sum(case when ${sets.completed} = 1 then ${sets.reps} else 0 end), 0)`,
    volume: sql<number>`coalesce(sum(case when ${sets.completed} = 1 then ${sets.weightKg} * ${sets.reps} else 0 end), 0)`,
  }).from(workouts)
    .leftJoin(workoutExercises, eq(workoutExercises.workoutId, workouts.id))
    .leftJoin(sets, eq(sets.workoutExerciseId, workoutExercises.id))
    .where(and(eq(workouts.status, "completed"), isNull(workouts.deletedAt)))
    .groupBy(workouts.id).orderBy(desc(workouts.startedAt), desc(workouts.id)).all();
}

export function deleteWorkout(id: string) {
  const now = Date.now();
  const result = db.update(workouts).set({ deletedAt: now, updatedAt: now })
    .where(and(eq(workouts.id, id), eq(workouts.status, "completed"), isNull(workouts.deletedAt))).run();
  if (!result.changes) throw new Error("Workout was not found.");
}

export type HistoryDraft = {
  name: string; startedAt: number; endedAt: number;
  entries: { id: string; exerciseId: string; name: string; supersetId?: string | null; sets: {
    id: string; parentSetId?: string | null; weightKg: number | null; reps: number | null; completed: boolean;
  }[] }[];
};

export function saveWorkoutHistory(id: string, draft: HistoryDraft) {
  db.transaction((tx) => {
    const workout = tx.select().from(workouts).where(and(eq(workouts.id, id), eq(workouts.status, "completed"),
      isNull(workouts.deletedAt))).get();
    if (!workout) throw new Error("Workout was not found.");
    const oldEntries = tx.select().from(workoutExercises).where(eq(workoutExercises.workoutId, id)).all();
    const oldGroups = new Set(oldEntries.flatMap((entry) => entry.supersetId ? [entry.supersetId] : []));
    const groupIds = new Map<string, string>();
    for (const entry of draft.entries) {
      if (entry.supersetId && !groupIds.has(entry.supersetId)) {
        groupIds.set(entry.supersetId, oldGroups.has(entry.supersetId) ? entry.supersetId : newId(tx));
      }
    }
    const now = Date.now();
    const keepEntries = new Set(draft.entries.map((entry) => entry.id));
    for (const entry of oldEntries) {
      if (!keepEntries.has(entry.id)) {
        tx.delete(sets).where(eq(sets.workoutExerciseId, entry.id)).run();
        tx.delete(workoutExercises).where(eq(workoutExercises.id, entry.id)).run();
      }
    }
    for (const [position, entry] of draft.entries.entries()) {
      const existing = oldEntries.find((old) => old.id === entry.id);
      if (existing && existing.exerciseId !== entry.exerciseId) throw new Error("Exercise identity changed.");
      if (!tx.select().from(exercises).where(eq(exercises.id, entry.exerciseId)).get()) throw new Error("Exercise was not found.");
      const entryId = existing?.id ?? newId(tx);
      const supersetId = entry.supersetId ? groupIds.get(entry.supersetId) ?? null : null;
      if (existing) tx.update(workoutExercises).set({ position, supersetId, updatedAt: now }).where(eq(workoutExercises.id, entryId)).run();
      else tx.insert(workoutExercises).values({ id: entryId, workoutId: id, exerciseId: entry.exerciseId,
        position, supersetId, createdAt: now, updatedAt: now }).run();
      const oldSets = tx.select().from(sets).where(eq(sets.workoutExerciseId, entryId)).all();
      const keepSets = new Set(entry.sets.map((set) => set.id));
      const setIds = new Map(entry.sets.map((set) => [set.id, oldSets.find((old) => old.id === set.id)?.id ?? newId(tx)]));
      for (const set of entry.sets) {
        const old = oldSets.find((item) => item.id === set.id);
        if (old && old.parentSetId && !keepSets.has(old.parentSetId)) throw new Error("A drop needs its parent set.");
      }
      for (const old of oldSets) if (!keepSets.has(old.id)) tx.delete(sets).where(eq(sets.id, old.id)).run();
      const ordered = [...entry.sets.filter((set) => !set.parentSetId), ...entry.sets.filter((set) => !!set.parentSetId)];
      for (const set of ordered) {
        const setPosition = entry.sets.indexOf(set);
        const old = oldSets.find((item) => item.id === set.id);
        const parentSetId = set.parentSetId ? setIds.get(set.parentSetId) ?? null : null;
        const values = { weightKg: set.weightKg, reps: set.reps, completed: set.completed, parentSetId, position: setPosition, updatedAt: now };
        if (old) tx.update(sets).set(values).where(eq(sets.id, old.id)).run();
        else tx.insert(sets).values({ ...values, id: setIds.get(set.id)!, workoutExerciseId: entryId, createdAt: now }).run();
      }
    }
    tx.update(workouts).set({ name: draft.name, startedAt: draft.startedAt, endedAt: draft.endedAt, updatedAt: now })
      .where(eq(workouts.id, id)).run();
  }, { behavior: "immediate" });
}
