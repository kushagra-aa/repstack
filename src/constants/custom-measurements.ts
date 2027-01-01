export const CUSTOM_MEASUREMENT_UNITS = ["kg", "cm", "%", "count"] as const;
export type CustomMeasurementUnit = (typeof CUSTOM_MEASUREMENT_UNITS)[number];
export const measurementNameKey = (name: string) => name.trim().toLocaleLowerCase("en-US");
