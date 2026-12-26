import { z } from "zod";

export const preferencesSchema = z.object({
  weightUnit: z.enum(["kg", "lb"]),
  weeklyTarget: z.number().int().min(1).max(7),
  prefill: z.boolean(),
  haptics: z.boolean(),
});
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = { weightUnit: "kg", weeklyTarget: 3, prefill: true, haptics: true };

export function displayWeight(kg: number, unit: Preferences["weightUnit"]) {
  return unit === "lb" ? kg * 2.2046226218487757 : kg;
}

export function canonicalWeight(value: number, unit: Preferences["weightUnit"]) {
  return unit === "lb" ? value / 2.2046226218487757 : value;
}

export function formatWeight(kg: number, unit: Preferences["weightUnit"]) {
  return Number(displayWeight(kg, unit).toFixed(2)).toLocaleString();
}
