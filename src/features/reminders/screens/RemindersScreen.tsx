import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, Linking, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DateTimeModal } from "@/components/overlays/DateTimeModal";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { Action, ErrorMessage, useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

import { useReminderError } from "../components/ReminderProvider";
import { reminderMessage } from "../services/reminder-plan";
import { requestReminderPermission } from "../services/reminder-notifications";

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function RemindersScreen() {
  const { ui, colors } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error, save } = usePreferences();
  const scheduleError = useReminderError();
  const [permission, setPermission] = useState<Notifications.PermissionStatus | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [timePicker, setTimePicker] = useState(false);

  const refreshPermission = useCallback(async () => {
    try { setPermission((await Notifications.getPermissionsAsync()).status); }
    catch (cause) { setLocalError(cause instanceof Error ? cause.message : "Could not check notification permission."); }
  }, []);
  useEffect(() => {
    void refreshPermission();
    const subscription = AppState.addEventListener("change", (state) => { if (state === "active") void refreshPermission(); });
    return () => subscription.remove();
  }, [refreshPermission]);

  async function toggle(enabled: boolean) {
    setLocalError(null);
    setBusy(true);
    try {
      if (enabled && !await requestReminderPermission()) {
        setLocalError("Notification permission is required for reminders.");
        await refreshPermission();
        return;
      }
      save({ ...preferences, remindersEnabled: enabled });
      await refreshPermission();
    } catch (cause) { setLocalError(cause instanceof Error ? cause.message : "Could not enable reminders."); }
    finally { setBusy(false); }
  }
  const time = new Date();
  time.setHours(Math.floor(preferences.reminderMinutes / 60), preferences.reminderMinutes % 60, 0, 0);
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Back" secondary onPress={() => router.back()} />
      <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>Reminders</Text>
    </View>
    <ScrollView contentContainerStyle={ui.content}>
      <ErrorMessage message={localError ?? error ?? scheduleError} />
      <View style={ui.card}>
        <View style={ui.row}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={ui.text}>Workout reminders</Text>
            <Text style={ui.subtitle}>Scheduled locally · Works offline</Text>
          </View>
          <Switch accessibilityLabel="Workout reminders" value={preferences.remindersEnabled} disabled={busy}
            onValueChange={(value) => { void toggle(value); }} />
        </View>
        <Text style={ui.subtitle}>Notification permission · {permission ?? "Checking"}</Text>
        {permission === "denied" && <Action title="Open notification settings" secondary onPress={() => {
          void Linking.openSettings().catch((cause: unknown) => setLocalError(cause instanceof Error ? cause.message : "Could not open settings."));
        }} />}
      </View>
      <View style={ui.card}>
        <Text style={ui.text}>Reminder days</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {[1, 2, 3, 4, 5, 6, 0].map((day) => {
            const selected = !!(preferences.reminderDays & (1 << day));
            return <Pressable key={day} accessibilityRole="checkbox" accessibilityLabel={days[day]} accessibilityState={{ checked: selected }}
              onPress={() => {
                const next = preferences.reminderDays ^ (1 << day);
                if (!next) { setLocalError("Select at least one reminder day."); return; }
                setLocalError(null);
                save({ ...preferences, reminderDays: next });
              }}
              style={{ minWidth: 40, minHeight: 48, flexGrow: 1, borderRadius: 10, alignItems: "center", justifyContent: "center",
                backgroundColor: selected ? "#7E22CE" : colors.background, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ color: selected ? "#FFFFFF" : colors.text, fontWeight: "700" }}>{days[day].slice(0, 2)}</Text>
            </Pressable>;
          })}
        </View>
      </View>
      <View style={ui.card}>
        <Text style={ui.text}>Reminder time</Text>
        <Action title={`${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}`}
          secondary onPress={() => setTimePicker(true)} />
      </View>
      <View style={ui.card}>
        <Text style={ui.text}>Reminder preview</Text>
        <Text style={ui.subtitle}>{reminderMessage}</Text>
      </View>
    </ScrollView>
    {timePicker && <DateTimeModal value={time} mode="time" onCancel={() => setTimePicker(false)} onConfirm={(date) => {
      save({ ...preferences, reminderMinutes: date.getHours() * 60 + date.getMinutes() });
      setTimePicker(false);
    }} />}
  </SafeAreaView>;
}
