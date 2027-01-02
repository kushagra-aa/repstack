import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

import { defaultPreferences } from "../services/preferences";
import { getPreferences, savePreferences } from "../services/settings.service";
import type { Preferences } from "../services/preferences";

export function usePreferences() {
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setPreferences(getPreferences()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load settings."); }
  }, []));
  function save(next: Preferences) {
    try { savePreferences(next); setPreferences(next); setError(null); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save settings."); return false; }
  }
  return { preferences, error, save };
}
