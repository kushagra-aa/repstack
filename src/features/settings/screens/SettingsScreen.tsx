import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";

import { usePreferences } from "../hooks/usePreferences";

export function SettingsScreen() {
  const { colors, ui } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error, save } = usePreferences();
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Settings</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error} />
    <ScrollView contentContainerStyle={ui.content}>
      <Action title="Workout reminders" secondary onPress={() => router.push("/reminders")} />
      <Action title="Appearance" secondary onPress={() => router.push("/appearance")} />
      <Action title="Accessibility" secondary onPress={() => router.push("/accessibility")} />
      <Action title="Privacy & Security" secondary onPress={() => router.push("/privacy-security")} />
      <View style={ui.card}>
        <Text style={ui.text}>Workout weight unit</Text>
        <View style={ui.row}>
          {(["kg", "lb"] as const).map((unit) => <Action key={unit} title={unit} secondary={preferences.weightUnit !== unit}
            onPress={() => save({ ...preferences, weightUnit: unit })} />)}
        </View>
      </View>
      <View style={ui.card}>
        <Text style={ui.text}>Workout numeric input</Text>
        <Text style={ui.subtitle}>Choose the keypad used for weight and repetitions during active workouts.</Text>
        {([["system", "System keyboard"], ["custom", "Custom numeric keypad"]] as const).map(([value, label]) =>
          <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: preferences.numericInput === value }}
            onPress={() => save({ ...preferences, numericInput: value })}
            style={{ minHeight: 48, justifyContent: "center", paddingHorizontal: 12, borderRadius: 10, borderWidth: 1,
              borderColor: preferences.numericInput === value ? colors.accent : colors.border }}>
            <Text style={ui.text}>{preferences.numericInput === value ? "●  " : "○  "}{label}</Text>
          </Pressable>)}
      </View>
      <View style={ui.card}>
        <Text style={ui.text}>Weekly workout target</Text>
        <View style={[ui.row, { flexWrap: "wrap" }]}>
          {Array.from({ length: 7 }, (_, i) => i + 1).map((target) => <Pressable key={target} accessibilityRole="button"
            accessibilityState={{ selected: target === preferences.weeklyTarget }}
            onPress={() => save({ ...preferences, weeklyTarget: target })}
            style={{ minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 10,
              backgroundColor: target === preferences.weeklyTarget ? "#7E22CE" : colors.background }}>
            <Text style={[ui.text, target === preferences.weeklyTarget && { color: "#FFFFFF" }]}>{target}</Text>
          </Pressable>)}
        </View>
      </View>
      {([
        ["Previous-set prefilling", "prefill"],
        ["Haptic feedback", "haptics"],
        ["Automatic rest timer", "autoRest"],
      ] as const).map(([label, key]) => <View key={key} style={[ui.card, ui.row]}>
        <Text style={[ui.text, { flex: 1 }]}>{label}</Text>
        <Switch accessibilityLabel={label} value={preferences[key]} onValueChange={(value) => { save({ ...preferences, [key]: value }); }} />
      </View>)}
      <View style={ui.card}>
        <Text style={ui.text}>Rest duration</Text>
        <View style={[ui.row, { flexWrap: "wrap" }]}>
          {[30, 60, 90, 120, 180, 300].map((seconds) => <Action key={seconds} title={`${seconds}s`}
            secondary={preferences.restSeconds !== seconds}
            onPress={() => save({ ...preferences, restSeconds: seconds })} />)}
        </View>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
