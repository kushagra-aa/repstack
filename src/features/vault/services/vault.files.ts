import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { exportPortableData } from "./vault.repository";
import { parsePortableData } from "./portable.schema";

export async function shareExport() {
  if (!(await Sharing.isAvailableAsync())) throw new Error("File sharing is unavailable on this device.");
  const data = exportPortableData();
  const file = new File(Paths.cache, `repstack-${Date.now()}.json`);
  file.create();
  file.write(JSON.stringify(data, null, 2));
  await Sharing.shareAsync(file.uri, { mimeType: "application/json", dialogTitle: "Export RepStack data" });
}

export async function pickImport() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "text/plain", "application/octet-stream"], copyToCacheDirectory: true, multiple: false,
  });
  if (result.canceled) return null;
  const file = new File(result.assets[0].uri);
  if (file.size > 20 * 1024 * 1024) throw new Error("The import file exceeds 20 MB.");
  let parsed: unknown;
  try { parsed = JSON.parse(await file.text()); }
  catch { throw new Error("The selected file is not valid JSON."); }
  return parsePortableData(parsed);
}
