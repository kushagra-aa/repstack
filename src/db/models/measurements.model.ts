import { InferInsertModel, InferSelectModel, sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import { MEASUREMENT_TYPES } from "@/constants/measurements";

export const measurements = sqliteTable("measurements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  portableId: text("portable_id"),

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
}, (t) => [uniqueIndex("measurements_portable_id_idx").on(t.portableId)]);

export type Measurement = InferSelectModel<typeof measurements>;
export type NewMeasurement = InferInsertModel<typeof measurements>;
