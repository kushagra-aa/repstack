export const MEASUREMENT_TYPES = [
  "weight",
  "chest",
  "waist",
  "body_fat",
  "muscle_mass",
] as const;

export type MeasurementType = (typeof MEASUREMENT_TYPES)[number];

export const MEASUREMENT_UNIT_MAP: Record<MeasurementType, string> = {
  body_fat: "%",
  muscle_mass: "Kg",
  chest: "inch",
  waist: "inch",
  weight: "Kg",
};

export const MEASUREMENT_LABELS: Record<MeasurementType, string> = {
  weight: "Weight",
  chest: "Chest",
  waist: "Waist",
  body_fat: "Body Fat",
  muscle_mass: "Muscle Mass",
} as const;

export const getMeasurementLabel = (m: MeasurementType): string =>
  MEASUREMENT_LABELS[m];
