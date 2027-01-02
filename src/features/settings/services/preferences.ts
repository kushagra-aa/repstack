import { z } from "zod";

export const preferencesSchema = z.object({
  weightUnit: z.enum(["kg", "lb"]),
  weeklyTarget: z.number().int().min(1).max(7),
  prefill: z.boolean(),
  haptics: z.boolean(),
  autoRest: z.boolean().default(true),
  remindersEnabled: z.boolean().default(false),
  reminderDays: z.number().int().min(1).max(127).default(42),
  reminderMinutes: z.number().int().min(0).max(1439).default(1080),
  theme: z.enum(["dark", "light", "system"]).default("dark"),
  handedness: z.enum(["left", "right"]).default("right"),
  reducedMotion: z.boolean().default(false),
  numericInput: z.enum(["system", "custom"]).default("system"),
  restSeconds: z.number().int().min(15).max(600).default(90),
});
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = { weightUnit: "kg", weeklyTarget: 3, prefill: true, haptics: true, autoRest: true, restSeconds: 90, numericInput: "system", reducedMotion: false, handedness: "right", theme: "dark", remindersEnabled: false, reminderDays: 42, reminderMinutes: 1080 };

export function displayWeight(kg: number, unit: Preferences["weightUnit"]) {
  return unit === "lb" ? kg * 2.2046226218487757 : kg;
}

export function canonicalWeight(value: number, unit: Preferences["weightUnit"]) {
  return unit === "lb" ? value / 2.2046226218487757 : value;
}

export function formatWeight(kg: number, unit: Preferences["weightUnit"]) {
  return Number(displayWeight(kg, unit).toFixed(2)).toLocaleString();
}
