import { z } from "zod";

import catalogue from "./starter.json";

const catalogueSchema = z.object({
  version: z.number().int().positive(),
  exercises: z.array(z.object({
    id: z.string().uuid(),
    name: z.string().trim().min(1),
    muscle: z.string().trim().min(1),
    equipment: z.string().trim().min(1),
    trackingType: z.literal("weight_reps"),
  })).refine((items) => new Set(items.map((item) => item.id)).size === items.length, "Duplicate exercise IDs"),
});

export function readStarterCatalogue() {
  return catalogueSchema.parse(catalogue);
}
