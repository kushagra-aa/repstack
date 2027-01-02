const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const crypto = require("node:crypto");
const { Buffer } = require("node:buffer");
const { TextEncoder } = require("node:util");
const ts = require("typescript");

const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  if (request.startsWith("@/")) request = path.join(process.cwd(), "src", request.slice(2));
  return resolveFilename.call(this, request, ...args);
};
require.extensions[".ts"] = (module, filename) => {
  const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  module._compile(output, filename);
};

const { parseBackup, standardBackup, backupContext } = require("../src/features/vault/services/backup.format.ts");
const { encryptBackup, decryptBackup } = require("../src/features/vault/services/backup.codec.ts");
const { parsePortableData } = require("../src/features/vault/services/portable.schema.ts");
const fixture = () => parsePortableData({
  format: "repstack", version: 10, exportedAt: "2027-01-01T12:00:00.000Z",
  exercises: [], workouts: [], measurements: [], sessions: [], customTypes: [],
});
const adapter = {
  async randomBytes(length) { return new Uint8Array(crypto.randomBytes(length)); },
  async deriveKey(password, salt) {
    return new Uint8Array(crypto.pbkdf2Sync(password, salt, 600_000, 32, "sha256"));
  },
  async seal(key, plaintext, aad) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    cipher.setAAD(aad);
    const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    return Buffer.concat([iv, ciphertext, cipher.getAuthTag()]).toString("base64");
  },
  async open(key, sealed, aad) {
    const bytes = Buffer.from(sealed, "base64");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
    decipher.setAAD(aad);
    decipher.setAuthTag(bytes.subarray(-16));
    return new Uint8Array(Buffer.concat([decipher.update(bytes.subarray(12, -16)), decipher.final()]));
  },
};

test("standard backups and legacy JSON remain readable", () => {
  const data = fixture();
  assert.deepEqual(parseBackup(standardBackup(data)), { kind: "ready", data });
  assert.deepEqual(parseBackup(data), { kind: "ready", data });
  assert.throws(() => parseBackup({ format: "repstack-backup", version: 99, protection: "none", payload: data }));
  assert.throws(() => parseBackup({ ...standardBackup(data), payload: {} }));
});

test("encrypted backups authenticate payloads, passwords and context", async () => {
  const data = fixture();
  const password = "correct horse 🔐 battery";
  const backup = await encryptBackup(data, password, adapter);
  assert.equal(parseBackup(backup).kind, "encrypted");
  assert.equal(backup.salt.length, 32);
  assert.ok(!JSON.stringify(backup).includes(password));
  assert.deepEqual(await decryptBackup(backup, password, adapter), data);
  await assert.rejects(decryptBackup(backup, "incorrect password", adapter), /Incorrect password or damaged/);
  const changed = Buffer.from(backup.sealed, "base64");
  changed[15] ^= 1;
  await assert.rejects(decryptBackup({ ...backup, sealed: changed.toString("base64") }, password, adapter), /damaged/);
  const contextMismatch = { ...adapter, open: (key, sealed) => adapter.open(key, sealed, new TextEncoder().encode(backupContext + "changed")) };
  await assert.rejects(decryptBackup(backup, password, contextMismatch), /damaged/);
});

test("invalid envelopes and weak creation passwords are rejected", async () => {
  const data = fixture();
  await assert.rejects(encryptBackup(data, "short", adapter), /12 characters/);
  assert.throws(() => parseBackup({ format: "repstack-backup", version: 1,
    protection: "pbkdf2-sha256-aes-256-gcm", salt: "00", sealed: "A".repeat(40) }));
  assert.throws(() => parseBackup({ format: "repstack-backup", version: 1,
    protection: "pbkdf2-sha256-aes-256-gcm", salt: "00".repeat(16), sealed: "not base64!" }));
});
