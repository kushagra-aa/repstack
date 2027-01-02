import { z } from "zod";

import { parsePortableData, type PortableData } from "./portable.schema";

export const maxBackupBytes = 30 * 1024 * 1024;
export const maxPayloadBytes = 20 * 1024 * 1024;
export const backupProtection = "pbkdf2-sha256-aes-256-gcm";
export const backupContext = "repstack-backup:1:pbkdf2-sha256-aes-256-gcm";

const header = { format: z.literal("repstack-backup"), version: z.literal(1) };
const standardSchema = z.object({ ...header, protection: z.literal("none"), payload: z.unknown() }).strict();
const encryptedSchema = z.object({
  ...header, protection: z.literal(backupProtection),
  salt: z.string().regex(/^[0-9a-f]{32}$/),
  sealed: z.string().min(40).max(maxBackupBytes).regex(/^[A-Za-z0-9+/]+={0,2}$/)
    .refine((value) => value.length % 4 === 0, "Invalid encrypted backup encoding."),
}).strict();

export type EncryptedBackup = z.infer<typeof encryptedSchema>;
export type BackupInput = { kind: "ready"; data: PortableData } | { kind: "encrypted"; backup: EncryptedBackup };
export type StandardBackup = {
  format: "repstack-backup"; version: 1; protection: "none"; payload: PortableData;
};

export function standardBackup(data: PortableData): StandardBackup {
  return { format: "repstack-backup", version: 1, protection: "none", payload: data };
}

export function parseBackup(input: unknown): BackupInput {
  if (typeof input !== "object" || input === null) throw new Error("Invalid RepStack backup.");
  if ("format" in input && input.format === "repstack") {
    return { kind: "ready", data: parsePortableData(input) };
  }
  const standard = standardSchema.safeParse(input);
  if (standard.success) return { kind: "ready", data: parsePortableData(standard.data.payload) };
  const encrypted = encryptedSchema.safeParse(input);
  if (encrypted.success) return { kind: "encrypted", backup: encrypted.data };
  throw new Error("Invalid or unsupported RepStack backup.");
}
