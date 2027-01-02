import { useCallback, useState } from "react";
import { Modal, ScrollView, Text, TextInput, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppDialog } from "@/components/overlays/AppDialog";
import { useModalAnimation } from "@/features/settings/components/MotionPreferencesProvider";
import { Action, ErrorMessage, useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

import { getDataManagementSummary, manageLocalData, type DataManagementAction } from "../services/data-management.service";

export function DataManagementScreen() {
  const { ui, colors } = useWorkoutUI();
  const router = useRouter();
  const dialog = useAppDialog();
  const animation = useModalAnimation("slide");
  const [summary, setSummary] = useState<ReturnType<typeof getDataManagementSummary> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [factory, setFactory] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  const refresh = useCallback(() => {
    try { setSummary(getDataManagementSummary()); setError(null); }
    catch (cause) { setSummary(null); setError(cause instanceof Error ? cause.message : "Could not read local data."); }
  }, []);
  useFocusEffect(refresh);

  function backup() {
    setFactory(false); setConfirmation("");
    router.push({ pathname: "/vault", params: { action: "create" } });
  }
  function apply(action: DataManagementAction) {
    try {
      manageLocalData(action, action === "factory-reset" ? confirmation : undefined);
      setFactory(false); setConfirmation(""); refresh();
      dialog("Operation complete", action === "reset-settings" ? "Application settings restored to defaults." : "The selected local data was removed.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not manage local data.");
      setFactory(false); setConfirmation(""); refreshAfterError();
    }
  }
  function refreshAfterError() {
    try { setSummary(getDataManagementSummary()); } catch { setSummary(null); }
  }
  function confirm(action: Exclude<DataManagementAction, "factory-reset">) {
    if (!summary) return;
    if (action === "reset-settings") {
      dialog("Reset settings?", "Restore default application preferences. Workout and measurement history will be preserved.",
        [{ text: "Cancel", style: "cancel" }, { text: "Reset settings", onPress: () => apply(action) }]);
    } else {
      const workout = action === "delete-workouts";
      dialog(workout ? "Delete workout data?" : "Delete measurement data?",
        workout
          ? `Permanently remove ${summary.workouts} workout records, their sets and derived personal records. Measurements and exercise definitions will remain.`
          : `Permanently remove ${summary.measurements} measurements and ${summary.sessions} sessions. Workouts and custom metric definitions will remain.`,
        [{ text: "Cancel", style: "cancel" }, { text: "Backup", style: "cancel", onPress: backup },
          { text: "Delete", style: "destructive", onPress: () => apply(action) }]);
    }
  }
  const disabled = !summary || summary.active;
  const danger = { backgroundColor: "#942D36", borderColor: "#C44850", borderWidth: 1 };
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Back" secondary onPress={() => router.back()} />
      <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>Data Management</Text>
    </View>
    <ScrollView contentContainerStyle={ui.content}>
      <ErrorMessage message={error} />
      {summary?.active && <Text accessibilityRole="alert" style={ui.subtitle}>Finish or discard the active workout before managing local data.</Text>}
      <Text style={ui.subtitle}>PREFERENCES</Text>
      <View style={ui.card}>
        <Text style={ui.text}>Reset Application Settings</Text>
        <Text style={ui.subtitle}>Restore default units, timers, appearance and accessibility preferences. History is preserved.</Text>
        <Action title="Reset Settings" secondary disabled={disabled} onPress={() => confirm("reset-settings")} />
      </View>
      <Text style={[ui.subtitle, { color: colors.danger }]}>DESTRUCTIVE ACTIONS · Cannot be undone</Text>
      <View style={[ui.card, { borderColor: "#94343B" }]}>
        <Text style={ui.text}>Delete All Workout Data</Text>
        <Text style={ui.subtitle}>Remove {summary?.workouts ?? "…"} workout records and derived personal records. Measurements and custom exercises remain.</Text>
        <Action title="Delete Workout Data" disabled={disabled} style={danger} onPress={() => confirm("delete-workouts")} />
      </View>
      <View style={[ui.card, { borderColor: "#94343B" }]}>
        <Text style={ui.text}>Delete All Measurement Data</Text>
        <Text style={ui.subtitle}>Remove {summary?.measurements ?? "…"} measurements and {summary?.sessions ?? "…"} sessions. Workout history and custom metrics remain.</Text>
        <Action title="Delete Measurement Data" disabled={disabled} style={danger} onPress={() => confirm("delete-measurements")} />
      </View>
      <View style={[ui.card, { borderColor: "#C44850" }]}>
        <Text style={[ui.text, { color: colors.danger }]}>Factory Reset</Text>
        <Text style={ui.subtitle}>Erase all local workouts, measurements, custom exercises, custom metrics and settings. Restore the starter catalogue.</Text>
        <Action title="Factory Reset RepStack" disabled={disabled} style={danger} onPress={() => { setConfirmation(""); setFactory(true); }} />
      </View>
      <Text style={ui.subtitle}>Saved backups and exported files remain outside RepStack.</Text>
    </ScrollView>
    <Modal transparent visible={factory} animationType={animation} onRequestClose={() => { setFactory(false); setConfirmation(""); }}>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "#000B" }}>
        <SafeAreaView edges={["bottom"]} style={[ui.card, { borderColor: "#C44850", borderRadius: 24, padding: 20 }]}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12 }}>
            <Text accessibilityRole="header" style={ui.title}>Confirm Factory Reset</Text>
            <Text style={[ui.subtitle, { color: colors.danger }]}>Permanent local data erasure</Text>
            <View style={ui.card}>
              <Text style={ui.text}>The following will be permanently deleted</Text>
              <Text style={ui.subtitle}>{summary?.workouts ?? 0} workout records and personal records</Text>
              <Text style={ui.subtitle}>{summary?.measurements ?? 0} measurements in {summary?.sessions ?? 0} sessions</Text>
              <Text style={ui.subtitle}>{summary?.customExercises ?? 0} custom exercises and {summary?.customTypes ?? 0} custom metrics</Text>
              <Text style={ui.subtitle}>All application preferences</Text>
            </View>
            <Text style={ui.subtitle}>Create a backup first if you want to restore this data later.</Text>
            <Action title="Create backup" secondary onPress={backup} />
            <Text style={ui.text}>Type RESET to confirm</Text>
            <TextInput accessibilityLabel="Type RESET to confirm" value={confirmation} onChangeText={setConfirmation}
              autoCapitalize="characters" autoCorrect={false} style={ui.input} />
            <Action title="Erase All Local Data" style={danger} disabled={confirmation !== "RESET" || disabled} onPress={() => apply("factory-reset")} />
            <Action title="Cancel" secondary onPress={() => { setFactory(false); setConfirmation(""); }} />
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  </SafeAreaView>;
}
