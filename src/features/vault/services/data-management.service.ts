import { count, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { customMeasurementTypes, exercises, measurements, measurementSessions, restTimers, sets, settings, workoutExercises, workouts } from "@/db/models";
import { readStarterCatalogue } from "@/features/exercises/catalogue";
import { notifyPreferencesChanged } from "@/features/settings/services/settings.service";

export type DataManagementAction = "reset-settings" | "delete-workouts" | "delete-measurements" | "factory-reset";

export function getDataManagementSummary() {
  return db.transaction((tx) => ({
    active: !!tx.select({ id: workouts.id }).from(workouts).where(eq(workouts.status, "active")).get(),
    workouts: tx.select({ total: count() }).from(workouts).get()?.total ?? 0,
    measurements: tx.select({ total: count() }).from(measurements).get()?.total ?? 0,
    sessions: tx.select({ total: count() }).from(measurementSessions).get()?.total ?? 0,
    customTypes: tx.select({ total: count() }).from(customMeasurementTypes).get()?.total ?? 0,
    customExercises: tx.select({ total: count() }).from(exercises).where(eq(exercises.isCustom, true)).get()?.total ?? 0,
  }));
}

export function manageLocalData(action: DataManagementAction, confirmation?: string) {
  if (action === "factory-reset" && confirmation !== "RESET") {
    throw new Error("Type RESET to confirm the factory reset.");
  }
  const catalogue = action === "factory-reset" ? readStarterCatalogue() : null;
  db.transaction((tx) => {
    if (tx.select({ id: workouts.id }).from(workouts).where(eq(workouts.status, "active")).get()) {
      throw new Error("Finish or discard the active workout before managing local data.");
    }
    if (action === "delete-workouts" || action === "factory-reset") {
      tx.delete(restTimers).run();
      tx.delete(sets).run();
      tx.delete(workoutExercises).run();
      tx.delete(workouts).run();
    }
    if (action === "delete-measurements" || action === "factory-reset") {
      tx.delete(measurements).run();
      tx.delete(measurementSessions).run();
    }
    if (action === "reset-settings") {
      tx.delete(settings).where(eq(settings.id, "preferences")).run();
    }
    if (catalogue) {
      tx.delete(customMeasurementTypes).run();
      tx.delete(exercises).run();
      for (const item of catalogue.exercises) {
        tx.insert(exercises).values({ ...item, catalogueVersion: catalogue.version }).run();
      }
      tx.delete(settings).run();
    }
  }, { behavior: "immediate" });
  if (action === "reset-settings" || action === "factory-reset") notifyPreferencesChanged();
}
