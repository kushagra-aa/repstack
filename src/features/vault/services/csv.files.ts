import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { serializeCsv, type CsvDataset, type CsvReport } from "./csv-report";

export async function createCsvFile(dataset: CsvDataset, report: CsvReport) {
  if (!report.rows.length) throw new Error("There are no rows to export.");
  const file = new File(Paths.cache, `repstack-${dataset}-${Date.now()}.csv`);
  file.create();
  try { await file.write(serializeCsv(report)); }
  catch (cause) {
    try { file.delete(); } catch { /* Best-effort cleanup of the new file. */ }
    throw cause;
  }
  return file;
}

export async function shareCsv(file: File) {
  if (!(await Sharing.isAvailableAsync())) throw new Error("File sharing is unavailable on this device.");
  await Sharing.shareAsync(file.uri, { mimeType: "text/csv", dialogTitle: "Share RepStack CSV" });
}
