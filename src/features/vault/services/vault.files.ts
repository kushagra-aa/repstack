import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { encryptBackup } from "./backup.codec";
import { maxBackupBytes, maxPayloadBytes, parseBackup, standardBackup } from "./backup.format";
import { nativeBackupCrypto } from "./backup.native-crypto";
import { exportPortableData } from "./vault.repository";

export async function shareExport() {
  if (!(await Sharing.isAvailableAsync())) throw new Error("File sharing is unavailable on this device.");
  const data = exportPortableData();
  const file = new File(Paths.cache, `repstack-${Date.now()}.json`);
  file.create();
  await file.write(JSON.stringify(data, null, 2));
  await Sharing.shareAsync(file.uri, { mimeType: "application/json", dialogTitle: "Export RepStack data" });
}

export async function createBackupFile(password?: string) {
  const data = exportPortableData();
  const payload = JSON.stringify(data);
  if (new TextEncoder().encode(payload).byteLength > maxPayloadBytes) throw new Error("The backup exceeds 20 MB.");
  const backup = password ? await encryptBackup(data, password, nativeBackupCrypto) : standardBackup(data);
  const serialized = JSON.stringify(backup);
  // Validate the envelope before exposing the file to the share sheet.
  parseBackup(JSON.parse(serialized));
  const date = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `repstack-backup-${date}-${Date.now()}.repstack`);
  file.create();
  try { await file.write(serialized); }
  catch (cause) {
    try { file.delete(); } catch { /* Best-effort cleanup of the new cache file. */ }
    throw cause;
  }
  return { file, encrypted: !!password, workouts: data.workouts.length, measurements: data.measurements.length,
    customTypes: data.customTypes.length, exercises: data.exercises.filter((exercise) => exercise.isCustom).length };
}

export async function saveBackupToFolder(file: File) {
  let directory: Directory;
  try { directory = await Directory.pickDirectoryAsync(); }
  catch (cause) {
    if (cause instanceof Error && cause.message.includes("cancelled by the user")) return false;
    throw cause;
  }
  const destination = directory.createFile(file.name, "application/octet-stream");
  try { await destination.write(await file.bytes()); }
  catch (cause) {
    try { destination.delete(); } catch { /* Best-effort cleanup of the new file. */ }
    throw cause;
  }
  return true;
}

export async function shareBackup(file: File) {
  if (!(await Sharing.isAvailableAsync())) throw new Error("File sharing is unavailable on this device.");
  await Sharing.shareAsync(file.uri, { mimeType: "application/json", dialogTitle: "Save or share RepStack backup" });
}

export async function pickBackup() {
  const result = await DocumentPicker.getDocumentAsync({
    type: "*/*", copyToCacheDirectory: true, multiple: false,
  });
  if (result.canceled) return null;
  const file = new File(result.assets[0].uri);
  if (file.size > maxBackupBytes) throw new Error("The backup file exceeds 30 MB.");
  let parsed: unknown;
  try { parsed = JSON.parse(await file.text()); }
  catch { throw new Error("The selected file is not valid JSON."); }
  return parseBackup(parsed);
}
