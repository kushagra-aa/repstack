import { sql } from "drizzle-orm";
import { check, index, integer, real, sqliteTable, text, uniqueIndex, type AnySQLiteColumn } from "drizzle-orm/sqlite-core";

export const exercises = sqliteTable("exercises", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  muscle: text("muscle").notNull(),
  equipment: text("equipment").notNull(),
  trackingType: text("tracking_type", { enum: ["weight_reps"] }).notNull(),
  catalogueVersion: integer("catalogue_version").notNull(),
  isCustom: integer("is_custom", { mode: "boolean" }).notNull().default(false),
  favorite: integer("favorite", { mode: "boolean" }).notNull().default(false),
  hidden: integer("hidden", { mode: "boolean" }).notNull().default(false),
});

export const workouts = sqliteTable("workouts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status", { enum: ["active", "completed", "discarded"] }).notNull(),
  startedAt: integer("started_at").notNull(),
  endedAt: integer("ended_at"),
  deletedAt: integer("deleted_at"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (t) => [
  uniqueIndex("one_active_workout").on(t.status).where(sql`${t.status} = 'active'`),
  check("workout_status", sql`${t.status} in ('active','completed','discarded')`),
]);

export const workoutExercises = sqliteTable("workout_exercises", {
  id: text("id").primaryKey(),
  workoutId: text("workout_id").notNull().references(() => workouts.id),
  exerciseId: text("exercise_id").notNull().references(() => exercises.id),
  supersetId: text("superset_id"),
  position: integer("position").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (t) => [index("workout_exercises_workout_idx").on(t.workoutId), index("workout_exercises_exercise_idx").on(t.exerciseId)]);

export const sets = sqliteTable("sets", {
  id: text("id").primaryKey(),
  workoutExerciseId: text("workout_exercise_id").notNull().references(() => workoutExercises.id),
  parentSetId: text("parent_set_id").references((): AnySQLiteColumn => sets.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  weightKg: real("weight_kg"),
  reps: integer("reps"),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (t) => [
  index("sets_workout_exercise_idx").on(t.workoutExerciseId),
  check("sets_weight_nonnegative", sql`${t.weightKg} is null or ${t.weightKg} >= 0`),
  check("sets_reps_positive", sql`${t.reps} is null or ${t.reps} > 0`),
  check("sets_complete_values", sql`${t.completed} = 0 or (${t.weightKg} is not null and ${t.reps} is not null)`),
]);

export const restTimers = sqliteTable("rest_timers", {
  workoutId: text("workout_id").primaryKey().references(() => workouts.id, { onDelete: "cascade" }),
  durationSeconds: integer("duration_seconds").notNull(),
  endsAt: integer("ends_at"),
  remainingMs: integer("remaining_ms").notNull(),
});
