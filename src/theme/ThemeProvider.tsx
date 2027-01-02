import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { getPreferences, subscribePreferences } from "@/features/settings/services/settings.service";

import { darkColors, lightColors, resolveColor, resolveStyles } from "./palette";

type Mode = "dark" | "light";
const ThemeContext = createContext<Mode>("dark");

export function ThemePreferencesProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(() => getPreferences().theme);
  const system = useColorScheme();
  useEffect(() => subscribePreferences(() => setPreference(getPreferences().theme)), []);
  const mode = preference === "system" ? (system === "light" ? "light" : "dark") : preference;
  return <ThemeContext.Provider value={mode}>{children}</ThemeContext.Provider>;
}

export function useThemeMode() {
  return useContext(ThemeContext);
}

export function useThemeColors() {
  const mode = useThemeMode();
  return { mode, colors: mode === "light" ? lightColors : darkColors, color: (value: string) => resolveColor(value, mode) };
}

export function useThemedStyles<T extends Record<string, object>>(styles: T) {
  const mode = useThemeMode();
  return useMemo(() => resolveStyles(styles, mode), [styles, mode]);
}
