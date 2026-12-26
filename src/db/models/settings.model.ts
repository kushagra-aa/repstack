import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  id: text("id").primaryKey(),
  weightUnit: text("weight_unit", { enum: ["kg", "lb"] }).notNull(),
  weeklyTarget: integer("weekly_target").notNull(),
  prefill: integer("prefill", { mode: "boolean" }).notNull(),
  haptics: integer("haptics", { mode: "boolean" }).notNull(),
  updatedAt: integer("updated_at").notNull(),
});
