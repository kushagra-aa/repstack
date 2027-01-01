import { eq } from "drizzle-orm";
import { z } from "zod";

import { MEASUREMENT_TYPES } from "@/constants/measurements";
import { db } from "@/db/client";
import { createPortableId } from "@/db/ids";
import { customMeasurementTypes, measurements, measurementSessions } from "@/db/models";
import { measurementSchema } from "@/schemas/measurement.schema";

import { validateCustomValue } from "./custom-measurement-types.service";

const entrySchema = z.union([
  z.object({ type: z.enum(MEASUREMENT_TYPES), value: z.number() }),
  z.object({ type: z.literal("custom"), customTypeId: z.string().uuid(), value: z.number() }),
]);
const sessionInput = z.object({
  measuredAt: z.date(), notes: z.string().max(1000).nullable(), entries: z.array(entrySchema).min(1),
}).superRefine((input, ctx) => {
  const types = new Set<string>();
  for (const entry of input.entries) {
    const key = entry.type === "custom" ? `custom:${entry.customTypeId}` : entry.type;
    if (types.has(key)) ctx.addIssue({ code: "custom", message: "Each type can appear only once per session." });
    types.add(key);
    if (entry.type !== "custom") {
      const result = measurementSchema.safeParse({ ...entry, measuredAt: input.measuredAt });
      if (!result.success) ctx.addIssue({ code: "custom", message: result.error.issues[0].message });
    }
  }
});
export type MeasurementSessionInput = z.infer<typeof sessionInput>;

export function getMeasurementSessions() {
  return db.select().from(measurementSessions).all();
}
export function getMeasurementSession(id: string) {
  const session = db.select().from(measurementSessions).where(eq(measurementSessions.id, id)).get();
  if (!session) throw new Error("Measurement session no longer exists.");
  const entries = db.select().from(measurements).where(eq(measurements.sessionId, id)).all();
  return { ...session, entries };
}

function entryKey(entry: { type: string; customTypeId?: string | null }) {
  return entry.type === "custom" ? `custom:${entry.customTypeId}` : entry.type;
}

export function saveMeasurementSession(input: MeasurementSessionInput, id?: string) {
  const parsed = sessionInput.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid measurement session.");
  const data = parsed.data;
  const measuredAt = new Date(Math.floor(data.measuredAt.getTime() / 1000) * 1000);
  const now = new Date(Math.floor(Date.now() / 1000) * 1000);
  return db.transaction((tx) => {
    const sessionId = id ?? createPortableId();
    const notes = data.notes?.trim() || null;
    const existing = tx.select().from(measurements).where(eq(measurements.sessionId, sessionId)).all();
    for (const entry of data.entries) {
      if (entry.type !== "custom") continue;
      const custom = tx.select().from(customMeasurementTypes).where(eq(customMeasurementTypes.id, entry.customTypeId)).get();
      if (!custom) throw new Error("Custom type no longer exists.");
      if (custom.archived && !existing.some((item) => entryKey(item) === entryKey(entry))) {
        throw new Error("Archived types cannot be added to a session.");
      }
      validateCustomValue(entry.value, custom.unit);
    }
    if (id) {
      const result = tx.update(measurementSessions).set({ measuredAt, notes, updatedAt: now })
        .where(eq(measurementSessions.id, id)).run();
      if (!result.changes) throw new Error("Measurement session no longer exists.");
    } else {
      tx.insert(measurementSessions).values({ id: sessionId, measuredAt, notes, createdAt: now, updatedAt: now }).run();
    }
    const wanted = new Set(data.entries.map(entryKey));
    for (const entry of existing) {
      if (!wanted.has(entryKey(entry))) tx.delete(measurements).where(eq(measurements.id, entry.id)).run();
    }
    for (const entry of data.entries) {
      const old = existing.find((item) => entryKey(item) === entryKey(entry));
      if (old) {
        tx.update(measurements).set({ value: entry.value, measuredAt }).where(eq(measurements.id, old.id)).run();
      } else {
        tx.insert(measurements).values({ portableId: createPortableId(), sessionId, type: entry.type,
          customTypeId: entry.type === "custom" ? entry.customTypeId : null, value: entry.value, measuredAt, createdAt: now }).run();
      }
      if (entry.type === "custom") tx.update(customMeasurementTypes).set({ unitLocked: true, updatedAt: now })
        .where(eq(customMeasurementTypes.id, entry.customTypeId)).run();
    }
    return sessionId;
  }, { behavior: "immediate" });
}

export function deleteMeasurementSession(id: string) {
  db.transaction((tx) => {
    if (!tx.select({ id: measurementSessions.id }).from(measurementSessions).where(eq(measurementSessions.id, id)).get()) {
      throw new Error("Measurement session no longer exists.");
    }
    tx.delete(measurements).where(eq(measurements.sessionId, id)).run();
    tx.delete(measurementSessions).where(eq(measurementSessions.id, id)).run();
  }, { behavior: "immediate" });
}
