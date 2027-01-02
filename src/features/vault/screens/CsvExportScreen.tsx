import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import type { File } from "expo-file-system";

import { DateTimeModal } from "@/components/overlays/DateTimeModal";
import { localDayRange, presetRange } from "@/features/progress/services/reporting.metrics";
import { Action, ErrorMessage, useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

import { buildCsvReport, csvDatasets, hasDateFilter, type CsvDataset } from "../services/csv-report";
import { createCsvFile, shareCsv } from "../services/csv.files";
import { saveBackupToFolder } from "../services/vault.files";
import { exportPortableData } from "../services/vault.repository";

type Preset = "all" | "30d" | "90d" | "custom";
const labels: Record<CsvDataset, string> = {
  workouts: "Workout sets", measurements: "Body measurements", exercises: "Custom exercises", metrics: "Custom metrics",
};
const rowLabels: Record<CsvDataset, string> = {
  workouts: "completed sets", measurements: "measurements", exercises: "custom exercises", metrics: "custom metrics",
};

export function CsvExportScreen() {
  const { ui, colors } = useWorkoutUI();
  const router = useRouter();
  const [initial] = useState(() => {
    try { return { data: exportPortableData(), error: null }; }
    catch (cause) { return { data: null, error: cause instanceof Error ? cause.message : "Could not load export data." }; }
  });
  const [dataset, setDataset] = useState<CsvDataset>("workouts");
  const [preset, setPreset] = useState<Preset>("all");
  const [first, setFirst] = useState(new Date());
  const [last, setLast] = useState(new Date());
  const [dateField, setDateField] = useState<"first" | "last" | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initial.error);

  const report = useMemo(() => {
    if (!initial.data) return { value: null, error: null };
    try {
      const range = !hasDateFilter(dataset) ? undefined : preset === "custom" ? localDayRange(first, last) : presetRange(preset, new Date());
      return { value: buildCsvReport(initial.data, dataset, range), error: null };
    } catch (cause) { return { value: null, error: cause instanceof Error ? cause.message : "Invalid date range." }; }
  }, [initial.data, dataset, preset, first, last]);

  useEffect(() => () => {
    if (file) {
      try { if (file.exists) file.delete(); } catch { /* Best-effort cache cleanup. */ }
    }
  }, [file]);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError(null);
    try { await action(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "CSV export failed."); }
    finally { setBusy(false); }
  }
  function back() {
    if (busy) return;
    if (file) { setFile(null); setSaved(false); setError(null); }
    else router.back();
  }
  function choice(label: string, selected: boolean, onPress: () => void) {
    return <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
      style={{ minHeight: 48, paddingHorizontal: 12, borderRadius: 10, justifyContent: "center",
        borderWidth: 1, borderColor: selected ? colors.accent : colors.border, backgroundColor: colors.surface }}>
      <Text style={[ui.text, selected && { color: colors.accent, fontWeight: "700" }]}>{selected ? "● " : "○ "}{label}</Text>
    </Pressable>;
  }

  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Back" secondary disabled={busy} onPress={back} />
      <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>Export CSV</Text>
    </View>
    <ScrollView contentContainerStyle={ui.content}>
      <ErrorMessage message={error ?? report.error} />
      {file ? <View style={ui.card}>
        <Text accessibilityRole="header" style={ui.title}>CSV ready</Text>
        <Text style={ui.subtitle}>{file.name}</Text>
        {saved && <Text accessibilityRole="alert" style={ui.subtitle}>Saved to the selected folder.</Text>}
        <Action title="Save to folder" disabled={busy} onPress={() => { void run(async () => { setSaved(await saveBackupToFolder(file)); }); }} />
        <Action title="Share CSV" secondary disabled={busy} onPress={() => { void run(() => shareCsv(file)); }} />
        <Action title="Export another dataset" secondary disabled={busy} onPress={back} />
      </View> : <>
        <View style={ui.card}>
          <Text accessibilityRole="header" style={ui.text}>Data category</Text>
          <Text style={ui.subtitle}>Choose one dataset per CSV file. CSV files are unencrypted.</Text>
          {csvDatasets.map((item) => choice(labels[item], dataset === item, () => { setDataset(item); setError(null); }))}
        </View>
        <View style={ui.card}>
          <Text accessibilityRole="header" style={ui.text}>Date range</Text>
          {hasDateFilter(dataset) ? <>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {([["30d", "30 days"], ["90d", "90 days"], ["all", "All time"], ["custom", "Custom"]] as const)
                .map(([value, label]) => choice(label, preset === value, () => { setPreset(value); setError(null); }))}
            </View>
            {preset === "custom" && <>
              <Action title={`From · ${first.toLocaleDateString()}`} secondary onPress={() => setDateField("first")} />
              <Action title={`To · ${last.toLocaleDateString()}`} secondary onPress={() => setDateField("last")} />
            </>}
            <Text style={ui.subtitle}>Dates use your device’s local calendar. CSV timestamps use UTC.</Text>
          </> : <Text style={ui.subtitle}>Definitions include all dates.</Text>}
        </View>
        <View style={ui.card}>
          <Text accessibilityRole="header" style={ui.text}>Export preview</Text>
          <Text style={ui.subtitle}>{report.value?.rows.length ?? 0} {rowLabels[dataset]}</Text>
          {!!report.value?.rows.length && <ScrollView horizontal showsHorizontalScrollIndicator>
            <View style={{ gap: 8 }}>
              {[report.value.headers, ...report.value.rows.slice(0, 3)].map((row, index) =>
                <View key={index} style={{ flexDirection: "row", gap: 8 }}>
                  {row.map((value, column) => <Text key={column} numberOfLines={2}
                    style={[ui.subtitle, { width: 140, fontWeight: index === 0 ? "700" : "400" }]}>{String(value ?? "")}</Text>)}
                </View>)}
            </View>
          </ScrollView>}
          {report.value?.rows.length === 0 && <Text style={ui.subtitle}>No matching records to export.</Text>}
        </View>
        <Action title="Generate CSV" disabled={busy || !report.value?.rows.length} onPress={() => {
          const value = report.value;
          if (value) void run(async () => { setFile(await createCsvFile(dataset, value)); });
        }} />
      </>}
    </ScrollView>
    {dateField && <DateTimeModal mode="date" value={dateField === "first" ? first : last} onCancel={() => setDateField(null)}
      onConfirm={(date) => { if (dateField === "first") setFirst(date); else setLast(date); setDateField(null); }} />}
  </SafeAreaView>;
}
