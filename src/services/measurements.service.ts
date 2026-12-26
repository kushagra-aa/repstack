import { desc, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { createPortableId } from "@/db/ids";
import { Measurement, measurements, NewMeasurement } from "@/db/models";

export async function createMeasurement(data: NewMeasurement) {
  await db.insert(measurements).values({
    portableId: createPortableId(),
    type: data.type,
    value: data.value,
    measuredAt: data.measuredAt,
  });
}
export async function updateMeasurement(id: number, data: NewMeasurement) {
  try {
    await db
      .update(measurements)
      .set({
        type: data.type,
        value: data.value,
        measuredAt: data.measuredAt,
      })
      .where(eq(measurements.id, id));
  } catch (e) {
    console.error("Error", e);
  }
}

export async function getMeasurements(type?: NewMeasurement["type"]) {
  let data: Measurement[] = [];
  try {
    if (type) {
      data = await db
        .select()
        .from(measurements)
        .where(eq(measurements.type, type))
        .orderBy(desc(measurements.measuredAt));
    }

    data = await db
      .select()
      .from(measurements)
      .orderBy(desc(measurements.measuredAt));
  } catch (e) {
    console.error("Error", e);
  }
  return data;
}

export async function deleteMeasurement(id: number) {
  return db.delete(measurements).where(eq(measurements.id, id));
}
