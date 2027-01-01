import { eq } from "drizzle-orm";
import { z } from "zod";

import { MEASUREMENT_LABELS } from "@/constants/measurements";
import { measurementNameKey } from "@/constants/custom-measurements";
import { db } from "@/db/client";
import { createPortableId } from "@/db/ids";
import { CUSTOM_MEASUREMENT_UNITS, customMeasurementTypes, type CustomMeasurementUnit } from "@/db/models";

const definition = z.object({ name: z.string().trim().min(1, "Enter a name.").max(40, "Use at most 40 characters."),
  unit: z.enum(CUSTOM_MEASUREMENT_UNITS) });

export function getCustomMeasurementTypes() {
  return db.select().from(customMeasurementTypes).all().sort((a, b) => a.name.localeCompare(b.name));
}

export function saveCustomMeasurementType(input: { name: string; unit: CustomMeasurementUnit }, id?: string) {
  const parsed = definition.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  const { name, unit } = parsed.data;
  const nameKey = measurementNameKey(name);
  if (Object.values(MEASUREMENT_LABELS).some((label) => measurementNameKey(label) === nameKey)) {
    throw new Error("A built-in measurement already uses this name.");
  }
  const now = new Date(Math.floor(Date.now() / 1000) * 1000);
  return db.transaction((tx) => {
    const duplicate = tx.select().from(customMeasurementTypes).where(eq(customMeasurementTypes.nameKey, nameKey)).get();
    if (duplicate && duplicate.id !== id) throw new Error("A custom type already uses this name.");
    if (id) {
      const current = tx.select().from(customMeasurementTypes).where(eq(customMeasurementTypes.id, id)).get();
      if (!current) throw new Error("Custom type no longer exists.");
      if (current.unitLocked && current.unit !== unit) throw new Error("The unit is locked after recording data.");
      tx.update(customMeasurementTypes).set({ name, nameKey, unit, updatedAt: now }).where(eq(customMeasurementTypes.id, id)).run();
      return id;
    }
    const nextId = createPortableId();
    tx.insert(customMeasurementTypes).values({ id: nextId, name, nameKey, unit, archived: false,
      unitLocked: false, createdAt: now, updatedAt: now }).run();
    return nextId;
  }, { behavior: "immediate" });
}

export function archiveCustomMeasurementType(id: string, archived: boolean) {
  const result = db.update(customMeasurementTypes).set({ archived, updatedAt: new Date() })
    .where(eq(customMeasurementTypes.id, id)).run();
  if (!result.changes) throw new Error("Custom type no longer exists.");
}

export function validateCustomValue(value: number, unit: CustomMeasurementUnit) {
  if (!Number.isFinite(value) || value <= 0) throw new Error("Value must be a positive finite number.");
  if (unit === "%" && value > 100) throw new Error("Percentage must be at most 100%.");
  if (unit === "count" && !Number.isSafeInteger(value)) throw new Error("Count must be a whole number.");
}
