import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import type { Preferences } from "@/features/settings/services/preferences";

import { reminderChannel, reminderMessage, reminderPlan, reminderPrefix } from "./reminder-plan";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

export async function prepareReminderChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(reminderChannel, {
      name: "Workout reminders", importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

export async function reminderPermission() {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function requestReminderPermission() {
  await prepareReminderChannel();
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function cancelOwnedReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(scheduled.filter((item) => item.identifier.startsWith(reminderPrefix))
    .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)));
}

export async function syncWorkoutReminders(preferences: Preferences) {
  const allowed = preferences.remindersEnabled && await reminderPermission();
  await cancelOwnedReminders();
  if (!allowed) return;
  await prepareReminderChannel();
  try {
    for (const entry of reminderPlan(preferences.reminderDays, preferences.reminderMinutes)) {
      await Notifications.scheduleNotificationAsync({
        identifier: entry.id,
        content: { title: "RepStack workout reminder", body: reminderMessage, data: { kind: "workout-reminder" } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: entry.weekday,
          hour: entry.hour, minute: entry.minute, channelId: reminderChannel },
      });
    }
  } catch (cause) {
    await cancelOwnedReminders();
    throw cause;
  }
}
