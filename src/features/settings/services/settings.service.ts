import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { settings } from "@/db/models";

import { defaultPreferences, preferencesSchema, type Preferences } from "./preferences";

const listeners = new Set<() => void>();

export function subscribePreferences(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function notifyPreferencesChanged() {
  for (const listener of listeners) listener();
}

export function getPreferences(): Preferences {
  const row = db.select().from(settings).where(eq(settings.id, "preferences")).get();
  return row ? preferencesSchema.parse(row) : defaultPreferences;
}

export function savePreferences(input: Preferences) {
  const values = preferencesSchema.parse(input);
  db.insert(settings).values({ id: "preferences", ...values, updatedAt: Date.now() })
    .onConflictDoUpdate({ target: settings.id, set: { ...values, updatedAt: Date.now() } }).run();
  notifyPreferencesChanged();
}
