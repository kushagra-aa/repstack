import { backupContext, backupProtection, maxPayloadBytes, type EncryptedBackup } from "./backup.format";
import { parsePortableData, type PortableData } from "./portable.schema";

// The native adapter uses AES-256-GCM with a 12-byte nonce and 16-byte tag.
// The sealed value is base64(nonce || ciphertext || tag).
export interface BackupCrypto {
  randomBytes(length: number): Promise<Uint8Array>;
  deriveKey(password: string, salt: Uint8Array): Promise<Uint8Array>;
  seal(key: Uint8Array, plaintext: Uint8Array, aad: Uint8Array): Promise<string>;
  open(key: Uint8Array, sealed: string, aad: Uint8Array): Promise<Uint8Array>;
}

const contextBytes = Uint8Array.from(backupContext, (character) => character.charCodeAt(0));
function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string) {
  return Uint8Array.from(hex.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
}

function checkPassword(password: string) {
  if (!password.length || password.length > 256) throw new Error("Enter a password of at most 256 characters.");
}

export async function encryptBackup(data: PortableData, password: string, crypto: BackupCrypto): Promise<EncryptedBackup> {
  checkPassword(password);
  if (password.length < 12) throw new Error("Use a password of at least 12 characters.");
  const plaintext = new TextEncoder().encode(JSON.stringify(data));
  let key: Uint8Array | undefined;
  try {
    if (plaintext.byteLength > maxPayloadBytes) throw new Error("The backup exceeds 20 MB.");
    const salt = await crypto.randomBytes(16);
    if (salt.length !== 16) throw new Error("Could not generate a secure salt.");
    key = await crypto.deriveKey(password, salt);
    const sealed = await crypto.seal(key, plaintext, contextBytes);
    return { format: "repstack-backup", version: 1, protection: backupProtection, salt: bytesToHex(salt), sealed };
  } finally { key?.fill(0); plaintext.fill(0); }
}

export async function decryptBackup(backup: EncryptedBackup, password: string, crypto: BackupCrypto): Promise<PortableData> {
  checkPassword(password);
  let key: Uint8Array | undefined;
  let plaintext: Uint8Array | undefined;
  try {
    key = await crypto.deriveKey(password, hexToBytes(backup.salt));
    try { plaintext = await crypto.open(key, backup.sealed, contextBytes); }
    catch { throw new Error("Incorrect password or damaged backup."); }
    if (plaintext.byteLength > maxPayloadBytes) throw new Error("The backup exceeds 20 MB.");
    let data: unknown;
    try { data = JSON.parse(new TextDecoder().decode(plaintext)); }
    catch { throw new Error("The decrypted backup is invalid."); }
    return parsePortableData(data);
  } finally { key?.fill(0); plaintext?.fill(0); }
}
