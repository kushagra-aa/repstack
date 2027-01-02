import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  id: text("id").primaryKey(),
  weightUnit: text("weight_unit", { enum: ["kg", "lb"] }).notNull(),
  weeklyTarget: integer("weekly_target").notNull(),
  prefill: integer("prefill", { mode: "boolean" }).notNull(),
  haptics: integer("haptics", { mode: "boolean" }).notNull(),
  autoRest: integer("auto_rest", { mode: "boolean" }).notNull().default(true),
  restSeconds: integer("rest_seconds").notNull().default(90),
  remindersEnabled: integer("reminders_enabled", { mode: "boolean" }).notNull().default(false),
  reminderDays: integer("reminder_days").notNull().default(42),
  reminderMinutes: integer("reminder_minutes").notNull().default(1080),
  theme: text("theme", { enum: ["dark", "light", "system"] }).notNull().default("dark"),
  handedness: text("handedness", { enum: ["left", "right"] }).notNull().default("right"),
  reducedMotion: integer("reduced_motion", { mode: "boolean" }).notNull().default(false),
  numericInput: text("numeric_input", { enum: ["system", "custom"] }).notNull().default("system"),
  updatedAt: integer("updated_at").notNull(),
});
