import { eq } from "drizzle-orm";
import { z } from "zod";

import { type MeasurementType } from "@/constants/measurements";
import { db } from "@/db/client";
import { createPortableId } from "@/db/ids";
import { measurements, measurementSessions } from "@/db/models";
import { measurementSchema } from "@/schemas/measurement.schema";

const sessionInput = z.object({
  measuredAt: z.date(),
  notes: z.string().max(1000).nullable(),
  entries: z.array(z.object({ type: measurementSchema.shape.type, value: z.number() })).min(1),
}).superRefine((input, ctx) => {
  const types = new Set<MeasurementType>();
  for (const entry of input.entries) {
    if (types.has(entry.type)) ctx.addIssue({ code: "custom", message: "Each type can appear only once per session." });
    types.add(entry.type);
    const result = measurementSchema.safeParse({ ...entry, measuredAt: input.measuredAt });
    if (!result.success) ctx.addIssue({ code: "custom", message: result.error.issues[0].message });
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

export function saveMeasurementSession(input: MeasurementSessionInput, id?: string) {
  const parsed = sessionInput.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid measurement session.");
  const data = parsed.data;
  const measuredAt = new Date(Math.floor(data.measuredAt.getTime() / 1000) * 1000);
  const now = new Date(Math.floor(Date.now() / 1000) * 1000);
  return db.transaction((tx) => {
    const sessionId = id ?? createPortableId();
    const notes = data.notes?.trim() || null;
    if (id) {
      const result = tx.update(measurementSessions).set({ measuredAt, notes, updatedAt: now })
        .where(eq(measurementSessions.id, id)).run();
      if (!result.changes) throw new Error("Measurement session no longer exists.");
    } else {
      tx.insert(measurementSessions).values({ id: sessionId, measuredAt, notes, createdAt: now, updatedAt: now }).run();
    }
    const existing = tx.select().from(measurements).where(eq(measurements.sessionId, sessionId)).all();
    const wanted = new Set(data.entries.map((entry) => entry.type));
    for (const entry of existing) {
      if (!wanted.has(entry.type)) tx.delete(measurements).where(eq(measurements.id, entry.id)).run();
    }
    for (const entry of data.entries) {
      const old = existing.find((item) => item.type === entry.type);
      if (old) {
        tx.update(measurements).set({ value: entry.value, measuredAt }).where(eq(measurements.id, old.id)).run();
      } else {
        tx.insert(measurements).values({ portableId: createPortableId(), sessionId, type: entry.type,
          value: entry.value, measuredAt, createdAt: now }).run();
      }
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
