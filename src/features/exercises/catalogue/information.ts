import { z } from "zod";

import information from "./information.json";

const licenseUrl = z.string().url().refine((url) => url.startsWith("https://creativecommons.org/"));
const informationSchema = z.object({
  sourceName: z.string().min(1),
  sourceUrl: z.string().url().refine((url) => url.startsWith("https://wger.de/")),
  authors: z.array(z.string().min(1)).min(1),
  license: z.string().min(1),
  licenseUrl,
  metadataAuthor: z.string().min(1),
  metadataLicense: z.string().min(1),
  metadataLicenseUrl: licenseUrl,
  primaryMuscles: z.array(z.string().min(1)),
  secondaryMuscles: z.array(z.string().min(1)),
  notes: z.array(z.string().min(1)).min(1),
});

const entries = z.record(z.string().uuid(), informationSchema).parse(information);

export function getExerciseInformation(id: string) {
  return entries[id] ?? null;
}
