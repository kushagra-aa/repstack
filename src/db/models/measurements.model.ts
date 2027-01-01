import { InferInsertModel, InferSelectModel, sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import { MEASUREMENT_TYPES } from "@/constants/measurements";
import { CUSTOM_MEASUREMENT_UNITS } from "@/constants/custom-measurements";

export { CUSTOM_MEASUREMENT_UNITS, type CustomMeasurementUnit } from "@/constants/custom-measurements";
export const STORED_MEASUREMENT_TYPES = [...MEASUREMENT_TYPES, "custom"] as const;

export const customMeasurementTypes = sqliteTable("custom_measurement_types", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameKey: text("name_key").notNull(),
  unit: text("unit", { enum: CUSTOM_MEASUREMENT_UNITS }).notNull(),
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
  unitLocked: integer("unit_locked", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
}, (t) => [uniqueIndex("custom_measurement_types_name_idx").on(t.nameKey)]);

export const measurements = sqliteTable("measurements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  portableId: text("portable_id"),
  sessionId: text("session_id").references(() => measurementSessions.id),
  customTypeId: text("custom_type_id").references(() => customMeasurementTypes.id),

  type: text("type", {
    enum: STORED_MEASUREMENT_TYPES,
  }).notNull(),

  value: real("value").notNull(),

  measuredAt: integer("measured_at", {
    mode: "timestamp",
  }).notNull(),

  createdAt: integer("created_at", {
    mode: "timestamp",
  })
    .default(sql`(unixepoch())`)
    .notNull(),
}, (t) => [uniqueIndex("measurements_portable_id_idx").on(t.portableId),
  uniqueIndex("measurements_session_type_idx").on(t.sessionId, t.type).where(sql`${t.customTypeId} IS NULL`),
  uniqueIndex("measurements_session_custom_type_idx").on(t.sessionId, t.customTypeId).where(sql`${t.customTypeId} IS NOT NULL`)]);

export const measurementSessions = sqliteTable("measurement_sessions", {
  id: text("id").primaryKey(),
  measuredAt: integer("measured_at", { mode: "timestamp" }).notNull(),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export type MeasurementSession = InferSelectModel<typeof measurementSessions>;
export type CustomMeasurementType = InferSelectModel<typeof customMeasurementTypes>;

export type Measurement = InferSelectModel<typeof measurements>;
export type NewMeasurement = InferInsertModel<typeof measurements>;
