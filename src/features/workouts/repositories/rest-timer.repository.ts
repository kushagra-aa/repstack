import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { restTimers, workouts } from "@/db/models";

export function getRestTimer(workoutId: string) {
  return db.select().from(restTimers).where(eq(restTimers.workoutId, workoutId)).get() ?? null;
}

export function remainingRestMs(timer: NonNullable<ReturnType<typeof getRestTimer>>, now: number) {
  return Math.max(0, timer.endsAt === null ? timer.remainingMs : timer.endsAt - now);
}

export function startRest(workoutId: string, seconds: number) {
  if (!Number.isInteger(seconds) || seconds < 15 || seconds > 600) throw new Error("Invalid rest duration.");
  db.transaction((tx) => {
    const workout = tx.select().from(workouts).where(eq(workouts.id, workoutId)).get();
    if (workout?.status !== "active") throw new Error("This workout is no longer active.");
    const values = { durationSeconds: seconds, remainingMs: seconds * 1000, endsAt: Date.now() + seconds * 1000 };
    tx.insert(restTimers).values({ workoutId, ...values })
      .onConflictDoUpdate({ target: restTimers.workoutId, set: values }).run();
  }, { behavior: "immediate" });
}

export function toggleRest(workoutId: string) {
  db.transaction((tx) => {
    const timer = tx.select().from(restTimers).where(eq(restTimers.workoutId, workoutId)).get();
    if (!timer) throw new Error("Rest timer was not found.");
    const now = Date.now();
    const remainingMs = remainingRestMs(timer, now);
    if (!remainingMs) return;
    tx.update(restTimers).set(timer.endsAt === null ? { endsAt: now + remainingMs } : { endsAt: null, remainingMs })
      .where(eq(restTimers.workoutId, workoutId)).run();
  }, { behavior: "immediate" });
}

export function clearRest(workoutId: string) {
  db.delete(restTimers).where(eq(restTimers.workoutId, workoutId)).run();
}
