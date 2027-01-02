import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, BackHandler, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppDialog } from "@/components/overlays/AppDialog";
import { Action, ErrorMessage, useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

import { decryptBackup } from "../services/backup.codec";
import { type BackupInput } from "../services/backup.format";
import { nativeBackupCrypto } from "../services/backup.native-crypto";
import { type PortableData } from "../services/portable.schema";
import { createBackupFile, pickBackup, saveBackupToFolder, shareBackup, shareExport } from "../services/vault.files";
import { importPortableData } from "../services/vault.repository";

type Step = "home" | "create" | "ready" | "restore" | "result";
type RestoreResult = ReturnType<typeof importPortableData>;
type CreatedBackup = Awaited<ReturnType<typeof createBackupFile>>;

export function VaultScreen() {
  const { ui, colors } = useWorkoutUI();
  const alert = useAppDialog();
  const router = useRouter();
  const { action, encrypted: encryptedParam } = useLocalSearchParams<{ action?: string; encrypted?: string }>();
  const [step, setStep] = useState<Step>(action === "create" ? "create" : "home");
  const [encrypted, setEncrypted] = useState(action === "create" && encryptedParam === "1");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [created, setCreated] = useState<CreatedBackup | null>(null);
  const [saved, setSaved] = useState(false);
  const [selected, setSelected] = useState<BackupInput | null>(null);
  const [preview, setPreview] = useState<PortableData | null>(null);
  const [result, setResult] = useState<{ counts: RestoreResult; mode: "merge" | "replace" } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => {
    if (created) {
      try { if (created.file.exists) created.file.delete(); }
      catch { /* Cache cleanup is best effort. */ }
    }
  }, [created]);

  function clearSecrets() { setPassword(""); setConfirm(""); setVisible(false); }
  const reset = useCallback(() => {
    setPassword(""); setConfirm(""); setVisible(false); setEncrypted(false); setCreated(null); setSaved(false); setSelected(null);
    setPreview(null); setResult(null); setError(null); setStep("home");
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (busy) return true;
      if (step !== "home") { reset(); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [busy, step, reset]);
  function back() {
    if (busy) return;
    if (step === "home") router.back();
    else reset();
  }
  async function run(action: () => Promise<void>) {
    setBusy(true); setError(null);
    try { await action(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Vault operation failed."); }
    finally { setBusy(false); }
  }
  async function create() {
    if (encrypted && (password.length < 12 || password.length > 256)) {
      setError("Use a password between 12 and 256 characters."); return;
    }
    if (encrypted && password !== confirm) { setError("Passwords do not match."); return; }
    await run(async () => {
      const backup = await createBackupFile(encrypted ? password : undefined);
      setCreated(backup); clearSecrets(); setStep("ready");
    });
  }
  async function select() {
    await run(async () => {
      const input = await pickBackup();
      if (!input) return;
      clearSecrets(); setSelected(input); setPreview(input.kind === "ready" ? input.data : null);
    });
  }
  async function unlock() {
    if (selected?.kind !== "encrypted") return;
    const backup = selected.backup;
    await run(async () => {
      const data = await decryptBackup(backup, password, nativeBackupCrypto);
      setPreview(data); clearSecrets();
    });
  }
  function restore(mode: "merge" | "replace") {
    if (!preview) return;
    const apply = () => {
      try {
        const counts = importPortableData(preview, mode);
        setResult({ counts, mode }); setStep("result"); setError(null);
        setPreview(null); setSelected(null); clearSecrets();
      } catch (cause) { setError(cause instanceof Error ? cause.message : "Restore failed."); }
    };
    if (mode === "replace") alert("Replace local data?",
      "This permanently replaces local workout history, measurements, sessions, custom measurement types and custom exercises. Exercise favorites, hidden states and settings are restored when included. Finish or discard any active workout first.",
      [{ text: "Cancel", style: "cancel" }, { text: "Replace", style: "destructive", onPress: apply }]);
    else apply();
  }
  function passwordField(label: string, value: string, change: (value: string) => void) {
    return <View style={{ gap: 6 }}>
      <Text style={ui.subtitle}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={change} secureTextEntry={!visible}
        autoCapitalize="none" autoCorrect={false} maxLength={256} editable={!busy} style={ui.input}
        placeholderTextColor={colors.muted} />
    </View>;
  }

  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      {step !== "home" && <Action title="Back" secondary disabled={busy} onPress={back} />}
      <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>
        {step === "home" ? "Vault" : step === "create" || step === "ready" ? "Create backup" : "Restore backup"}
      </Text>
      {step === "home" && <Action title="Back" secondary disabled={busy} onPress={back} />}
    </View>
    <ScrollView contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
      <ErrorMessage message={error} />
      {busy && <View style={ui.row}><ActivityIndicator color={colors.accent} /><Text style={ui.subtitle}>Processing locally…</Text></View>}
      {step === "home" && <>
        <View style={ui.card}>
          <Text style={ui.title}>Create backup</Text>
          <Text style={ui.subtitle}>Package completed workouts, measurements, exercises and settings for offline storage.</Text>
          <Action title="Create backup" disabled={busy} onPress={() => { setError(null); setStep("create"); }} />
        </View>
        <View style={ui.card}>
          <Text style={ui.title}>Restore backup</Text>
          <Text style={ui.subtitle}>Open a RepStack backup or an earlier JSON export.</Text>
          <Action title="Restore backup" secondary disabled={busy} onPress={() => { setError(null); setStep("restore"); }} />
        </View>
        <View style={ui.card}>
          <Text style={ui.title}>Export data</Text>
          <Text style={ui.subtitle}>Generate a spreadsheet-friendly CSV report.</Text>
          <Action title="Export CSV" secondary disabled={busy} onPress={() => router.push("/vault-csv")} />
        </View>
        <View style={ui.card}>
          <Text style={ui.text}>JSON export</Text>
          <Text style={ui.subtitle}>Share an unencrypted portable JSON file.</Text>
          <Action title="Export JSON" secondary disabled={busy} onPress={() => { void run(shareExport); }} />
        </View>
        <View style={ui.card}>
          <Text style={ui.title}>Data management</Text>
          <Text style={ui.subtitle}>Reset preferences or remove local data.</Text>
          <Action title="Manage local data" secondary disabled={busy} onPress={() => router.push("/vault-data")} />
        </View>
      </>}
      {step === "create" && <>
        <View style={ui.card}>
          <Text style={ui.text}>Included in backup</Text>
          <Text style={ui.subtitle}>Completed workouts, body measurements, custom exercises and metrics, and preferences. Active workouts are excluded.</Text>
        </View>
        <View style={ui.card}>
          <View style={ui.row}>
            <Text style={[ui.text, { flex: 1 }]}>Password protection</Text>
            <Switch accessibilityLabel="Password protection" value={encrypted} disabled={busy}
              onValueChange={(value) => { setEncrypted(value); clearSecrets(); setError(null); }} />
          </View>
          {encrypted ? <>
            {passwordField("Password", password, setPassword)}
            {passwordField("Confirm password", confirm, setConfirm)}
            <Action title={visible ? "Hide password" : "Show password"} secondary disabled={busy} onPress={() => setVisible(!visible)} />
            <Text style={ui.subtitle}>Use at least 12 characters. Forgotten passwords cannot be recovered.</Text>
          </> : <Text style={ui.subtitle}>Anyone with this backup file can read its contents.</Text>}
        </View>
        <Action title={encrypted ? "Create encrypted backup" : "Create backup"} disabled={busy} onPress={() => { void create(); }} />
      </>}
      {step === "ready" && created && <View style={ui.card}>
        <Text accessibilityRole="header" style={ui.title}>Backup ready</Text>
        <Text style={ui.subtitle}>{created.file.name} · {created.encrypted ? "Encrypted" : "Standard"}</Text>
        <Text style={ui.text}>{created.workouts} workouts · {created.measurements} measurements</Text>
        <Text style={ui.subtitle}>{created.exercises} custom exercises · {created.customTypes} custom metrics · Settings included</Text>
        {saved && <Text accessibilityRole="alert" style={ui.subtitle}>Saved to the selected folder.</Text>}
        <Action title="Save to folder" disabled={busy} onPress={() => { void run(async () => { setSaved(await saveBackupToFolder(created.file)); }); }} />
        <Action title="Share backup" secondary disabled={busy} onPress={() => { void run(() => shareBackup(created.file)); }} />
        <Action title="Done" secondary disabled={busy} onPress={reset} />
      </View>}
      {step === "restore" && <>
        <View style={ui.card}>
          <Text style={ui.text}>Backup file</Text>
          <Action title={selected ? "Select different file" : "Select backup file"} secondary disabled={busy} onPress={() => { void select(); }} />
        </View>
        {selected?.kind === "encrypted" && !preview && <View style={ui.card}>
          <Text style={ui.text}>Encrypted backup</Text>
          <Text style={ui.subtitle}>Decryption runs on this device.</Text>
          {passwordField("Backup password", password, setPassword)}
          <Action title={visible ? "Hide password" : "Show password"} secondary disabled={busy} onPress={() => setVisible(!visible)} />
          <Action title="Unlock and preview" disabled={busy || !password} onPress={() => { void unlock(); }} />
        </View>}
        {preview && <View style={ui.card}>
          <Text accessibilityRole="header" style={ui.title}>Restore preview</Text>
          <Text style={ui.subtitle}>Created {new Date(preview.exportedAt).toLocaleString()} · Vault v{preview.version}</Text>
          <Text style={ui.text}>{preview.workouts.length} workouts · {preview.measurements.length} measurements</Text>
          <Text style={ui.subtitle}>{preview.customTypes.length} custom metrics · {preview.exercises.filter((item) => item.isCustom).length} custom exercises</Text>
          <Text style={ui.subtitle}>Merge keeps matching local records and settings. Replace restores the backup and removes existing local history.</Text>
          <Action title="Merge" disabled={busy} onPress={() => restore("merge")} />
          <Action title="Replace local data" secondary disabled={busy} onPress={() => restore("replace")} />
        </View>}
      </>}
      {step === "result" && result && <View style={ui.card}>
        <Text accessibilityRole="header" style={ui.title}>Restore complete</Text>
        <Text style={ui.subtitle}>{result.mode === "merge" ? "Merged into local data." : "Local data replaced."}</Text>
        <Text style={ui.text}>{result.counts.addedWorkouts} workouts added</Text>
        <Text style={ui.text}>{result.counts.addedMeasurements} measurements added</Text>
        <Text style={ui.text}>{result.counts.addedSessions} sessions added</Text>
        <Text style={ui.text}>{result.counts.addedCustomTypes} custom metrics added</Text>
        <Action title="Return to Vault" onPress={reset} />
      </View>}
    </ScrollView>
  </SafeAreaView>;
}
