import { z } from "zod";

import { MEASUREMENT_TYPES } from "@/constants/measurements";

export const measurementSchema = z.object({
  type: z.enum([...MEASUREMENT_TYPES]),
  value: z
    .number({ error: "Enter a number" })
    .positive("Must be greater than 0"),
  measuredAt: z.date(),
});

export type MeasurementFormValues = z.infer<typeof measurementSchema>;
