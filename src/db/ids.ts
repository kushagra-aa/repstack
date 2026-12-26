import { sql } from "drizzle-orm";
import { db } from "./client";

export function createPortableId() {
  const row = db.get<{ id: string }>(sql`select lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) || '-8' || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6))) as id`);
  if (!row?.id) throw new Error("Could not generate an identifier.");
  return row.id;
}
