import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppDialog } from "@/components/overlays/AppDialog";
import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";

import { type PortableData } from "../services/portable.schema";
import { pickImport, shareExport } from "../services/vault.files";
import { importPortableData } from "../services/vault.repository";

export function VaultScreen() {
  const { ui } = useWorkoutUI();
  const alert = useAppDialog();
  const router = useRouter();
  const [preview, setPreview] = useState<PortableData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  async function run(action: () => Promise<void>) {
    setBusy(true); setError(null); setMessage(null);
    try { await action(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Vault operation failed."); }
    finally { setBusy(false); }
  }
  function importData(mode: "merge" | "replace") {
    if (!preview) return;
    const apply = () => {
      try {
        const result = importPortableData(preview, mode);
        setMessage(`Imported ${result.addedWorkouts} workouts, ${result.addedMeasurements} measurements, ${result.addedSessions} sessions and ${result.addedCustomTypes} custom types.`);
        setError(null); setPreview(null);
      } catch (cause) { setError(cause instanceof Error ? cause.message : "Import failed."); }
    };
    if (mode === "replace") alert("Replace local data?",
      "This permanently replaces local workout history, measurements, sessions, custom measurement types and custom exercises with the selected file. Exercise favorites and hidden states are also restored. Finish or discard any active workout first.",
      [{ text: "Cancel", style: "cancel" }, { text: "Replace", style: "destructive", onPress: apply }]);
    else apply();
  }
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Vault</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error} />
    <ScrollView contentContainerStyle={ui.content}>
      {message && <Text accessibilityRole="alert" style={ui.text}>{message}</Text>}
      <View style={ui.card}>
        <Text style={ui.title}>Export data</Text>
        <Text style={ui.subtitle}>Share a JSON file containing completed workouts, exercises, measurements, sessions, custom types and settings. Active workouts are excluded.</Text>
        <Action title="Export JSON" disabled={busy} onPress={() => { void run(shareExport); }} />
      </View>
      <View style={ui.card}>
        <Text style={ui.title}>Import data</Text>
        <Action title="Select JSON file" disabled={busy} secondary onPress={() => { void run(async () => { setPreview(await pickImport()); }); }} />
        {preview && <>
          <Text style={ui.text}>Preview · {preview.workouts.length} workouts · {preview.measurements.length} measurements · {preview.sessions.length} sessions · {preview.customTypes.length} custom types</Text>
          <Text style={ui.subtitle}>Merge keeps local records with matching IDs and retains local settings. Replace also restores settings when included.</Text>
          <Action title="Merge" onPress={() => importData("merge")} />
          <Action title="Replace local data" secondary onPress={() => importData("replace")} />
          <Action title="Cancel import" secondary onPress={() => setPreview(null)} />
        </>}
      </View>
    </ScrollView>
  </SafeAreaView>;
}
