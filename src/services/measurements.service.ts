import { and, desc, eq, isNull } from "drizzle-orm";

import { db } from "@/db/client";
import { createPortableId } from "@/db/ids";
import { measurements, type NewMeasurement } from "@/db/models";
import { measurementSchema } from "@/schemas/measurement.schema";

export function createMeasurement(data: NewMeasurement) {
  const values = measurementSchema.parse(data);
  db.insert(measurements).values({ portableId: createPortableId(), ...values }).run();
}

export function updateMeasurement(id: number, data: NewMeasurement) {
  const values = measurementSchema.parse(data);
  const result = db.update(measurements).set(values).where(and(eq(measurements.id, id), isNull(measurements.sessionId))).run();
  if (!result.changes) throw new Error("Measurement no longer exists.");
}

export function getMeasurements(type?: NewMeasurement["type"]) {
  return db.select().from(measurements)
    .where(type ? eq(measurements.type, type) : undefined)
    .orderBy(desc(measurements.measuredAt), desc(measurements.id)).all();
}

export function deleteMeasurement(id: number) {
  const result = db.delete(measurements).where(and(eq(measurements.id, id), isNull(measurements.sessionId))).run();
  if (!result.changes) throw new Error("Measurement no longer exists.");
}
