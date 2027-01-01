import { and, desc, eq, isNull, lt, ne, or } from "drizzle-orm";

import { isMeasurementType, measurementKey, type MeasurementFilter } from "@/constants/measurements";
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

export function getMeasurements(type?: MeasurementFilter) {
  const condition = type && isMeasurementType(type) ? eq(measurements.type, type) :
    type ? eq(measurements.customTypeId, type.slice(7)) : undefined;
  return db.select().from(measurements)
    .where(condition)
    .orderBy(desc(measurements.measuredAt), desc(measurements.id)).all();
}

export function getPreviousMeasurements(before: Date, excludeSessionId?: string) {
  const startOfDay = new Date(before.getFullYear(), before.getMonth(), before.getDate());
  const rows = db.select({ id: measurements.id, type: measurements.type, customTypeId: measurements.customTypeId,
    value: measurements.value, measuredAt: measurements.measuredAt }).from(measurements)
    .where(and(lt(measurements.measuredAt, startOfDay), excludeSessionId
      ? or(isNull(measurements.sessionId), ne(measurements.sessionId, excludeSessionId)) : undefined))
    .orderBy(desc(measurements.measuredAt), desc(measurements.id)).all();
  const previous = new Map<string, { value: number; measuredAt: Date }>();
  for (const row of rows) {
    const key = measurementKey(row);
    if (!previous.has(key)) previous.set(key, { value: row.value, measuredAt: row.measuredAt });
  }
  return previous;
}

export function deleteMeasurement(id: number) {
  const result = db.delete(measurements).where(and(eq(measurements.id, id), isNull(measurements.sessionId))).run();
  if (!result.changes) throw new Error("Measurement no longer exists.");
}
