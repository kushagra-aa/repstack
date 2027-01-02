import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";

import { getPreferences, subscribePreferences } from "@/features/settings/services/settings.service";

import { syncWorkoutReminders } from "../services/reminder-notifications";

const ReminderContext = createContext<string | null>(null);

export function useReminderError() {
  return useContext(ReminderContext);
}

export function ReminderProvider({ children }: { children: ReactNode }) {
  const [error, setError] = useState<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const lastKey = useRef<string | null>(null);
  useEffect(() => {
    let active = true;
    function sync(force = false) {
      const prefs = getPreferences();
      const key = JSON.stringify([prefs.remindersEnabled, prefs.reminderDays, prefs.reminderMinutes]);
      if (!force && lastKey.current === key) return;
      lastKey.current = key;
      queue.current = queue.current.then(async () => {
        try {
          await syncWorkoutReminders(prefs);
          if (active) setError(null);
        } catch (cause) {
          lastKey.current = null;
          if (active) setError(cause instanceof Error ? cause.message : "Could not schedule reminders.");
        }
      });
    }
    sync(true);
    const unsubscribe = subscribePreferences(() => sync());
    const state = AppState.addEventListener("change", (state) => { if (state === "active") sync(true); });
    return () => { active = false; unsubscribe(); state.remove(); };
  }, []);
  return <ReminderContext.Provider value={error}>{children}</ReminderContext.Provider>;
}
