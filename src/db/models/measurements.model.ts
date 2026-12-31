import { InferInsertModel, InferSelectModel, sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import { MEASUREMENT_TYPES } from "@/constants/measurements";

export const measurements = sqliteTable("measurements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  portableId: text("portable_id"),
  sessionId: text("session_id").references(() => measurementSessions.id),

  type: text("type", {
    enum: MEASUREMENT_TYPES,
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
  uniqueIndex("measurements_session_type_idx").on(t.sessionId, t.type)]);

export const measurementSessions = sqliteTable("measurement_sessions", {
  id: text("id").primaryKey(),
  measuredAt: integer("measured_at", { mode: "timestamp" }).notNull(),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export type MeasurementSession = InferSelectModel<typeof measurementSessions>;

export type Measurement = InferSelectModel<typeof measurements>;
export type NewMeasurement = InferInsertModel<typeof measurements>;
