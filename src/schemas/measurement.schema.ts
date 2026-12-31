import { z } from "zod";

import { MEASUREMENT_TYPES } from "@/constants/measurements";

export const measurementSchema = z.object({
  type: z.enum([...MEASUREMENT_TYPES]),
  value: z
    .number({ error: "Enter a number" })
    .finite("Enter a finite number")
    .positive("Must be greater than 0"),
  measuredAt: z.date(),
}).refine((entry) => entry.type !== "body_fat" || entry.value <= 100, {
  path: ["value"], message: "Body fat must be at most 100%.",
});

export type MeasurementFormValues = z.infer<typeof measurementSchema>;
