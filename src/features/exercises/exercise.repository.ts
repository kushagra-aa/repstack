import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db/client";
import { exercises } from "@/db/models";
import { newId } from "@/features/workouts/repositories/workout.repository";

const definition = z.object({
  name: z.string().trim().min(1, "Enter an exercise name.").max(100),
  muscle: z.string().trim().min(1, "Enter a muscle group.").max(60),
  equipment: z.string().trim().min(1, "Enter equipment.").max(60),
});

export type ExerciseDefinition = z.input<typeof definition>;

export function getExercise(id: string) {
  return db.select().from(exercises).where(eq(exercises.id, id)).get() ?? null;
}

export function saveExercise(input: ExerciseDefinition, id?: string) {
  const result = definition.safeParse(input);
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Check the exercise details.");
  const values = result.data;
  return db.transaction((tx) => {
    if (id && !tx.select().from(exercises).where(and(eq(exercises.id, id), eq(exercises.isCustom, true))).get()) {
      throw new Error("Only custom exercises can be edited.");
    }
    const duplicate = tx.select().from(exercises).where(sql`lower(trim(${exercises.name})) = lower(${values.name})`).all()
      .some((item) => item.id !== id && item.equipment.toLowerCase() === values.equipment.toLowerCase());
    if (duplicate) throw new Error("An exercise with this name and equipment already exists.");
    if (id) {
      tx.update(exercises).set(values).where(eq(exercises.id, id)).run();
      return id;
    }
    const newExerciseId = newId(tx);
    tx.insert(exercises).values({ ...values, id: newExerciseId, trackingType: "weight_reps",
      catalogueVersion: 1, isCustom: true }).run();
    return newExerciseId;
  }, { behavior: "immediate" });
}

export function setExercisePreference(id: string, field: "favorite" | "hidden", value: boolean) {
  const result = db.update(exercises).set({ [field]: value }).where(eq(exercises.id, id)).run();
  if (!result.changes) throw new Error("Exercise was not found.");
}
