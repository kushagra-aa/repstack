export const LEGACY_MEASUREMENT_TYPES = ["weight", "chest", "waist", "body_fat", "muscle_mass"] as const;

export const MEASUREMENT_TYPES = [
  ...LEGACY_MEASUREMENT_TYPES,
  "fat_mass", "lean_mass", "neck", "hips",
  "left_upper_arm", "right_upper_arm", "left_forearm", "right_forearm",
  "left_thigh", "right_thigh", "left_calf", "right_calf",
] as const;

export type MeasurementType = (typeof MEASUREMENT_TYPES)[number];
export type MeasurementFilter = MeasurementType | `custom:${string}`;
export function measurementKey(item: { type: string; customTypeId?: string | null }): string {
  return item.type === "custom" ? `custom:${item.customTypeId}` : item.type;
}

export const MEASUREMENT_UNIT_MAP: Record<MeasurementType, string> = {
  weight: "kg", body_fat: "%", muscle_mass: "kg", fat_mass: "kg", lean_mass: "kg",
  chest: "in", waist: "in", neck: "cm", hips: "cm",
  left_upper_arm: "cm", right_upper_arm: "cm", left_forearm: "cm", right_forearm: "cm",
  left_thigh: "cm", right_thigh: "cm", left_calf: "cm", right_calf: "cm",
};

export const MEASUREMENT_LABELS: Record<MeasurementType, string> = {
  weight: "Weight", chest: "Chest", waist: "Waist", body_fat: "Body fat", muscle_mass: "Muscle mass",
  fat_mass: "Fat mass", lean_mass: "Lean mass", neck: "Neck", hips: "Hips",
  left_upper_arm: "Left upper arm", right_upper_arm: "Right upper arm",
  left_forearm: "Left forearm", right_forearm: "Right forearm",
  left_thigh: "Left thigh", right_thigh: "Right thigh", left_calf: "Left calf", right_calf: "Right calf",
};

export const MEASUREMENT_GROUPS: { label: string; types: readonly MeasurementType[] }[] = [
  { label: "Body composition", types: ["weight", "body_fat", "muscle_mass", "fat_mass", "lean_mass"] },
  { label: "Torso", types: ["chest", "waist", "neck", "hips"] },
  { label: "Arms", types: ["left_upper_arm", "right_upper_arm", "left_forearm", "right_forearm"] },
  { label: "Legs", types: ["left_thigh", "right_thigh", "left_calf", "right_calf"] },
];

export const getMeasurementLabel = (m: MeasurementType): string => MEASUREMENT_LABELS[m];

export function isMeasurementType(value: string): value is MeasurementType {
  return (MEASUREMENT_TYPES as readonly string[]).includes(value);
}
