import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { Action, colors, ErrorMessage, ui } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "../hooks/usePreferences";

export function SettingsScreen() {
  const router = useRouter();
  const { preferences, error, save } = usePreferences();
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Settings</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error} />
    <ScrollView contentContainerStyle={ui.content}>
      <View style={ui.card}>
        <Text style={ui.text}>Workout weight unit</Text>
        <View style={ui.row}>
          {(["kg", "lb"] as const).map((unit) => <Action key={unit} title={unit} secondary={preferences.weightUnit !== unit}
            onPress={() => save({ ...preferences, weightUnit: unit })} />)}
        </View>
      </View>
      <View style={ui.card}>
        <Text style={ui.text}>Weekly workout target</Text>
        <View style={[ui.row, { flexWrap: "wrap" }]}>
          {Array.from({ length: 7 }, (_, i) => i + 1).map((target) => <Pressable key={target} accessibilityRole="button"
            accessibilityState={{ selected: target === preferences.weeklyTarget }}
            onPress={() => save({ ...preferences, weeklyTarget: target })}
            style={{ minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 10,
              backgroundColor: target === preferences.weeklyTarget ? "#7E22CE" : colors.background }}>
            <Text style={ui.text}>{target}</Text>
          </Pressable>)}
        </View>
      </View>
      {([
        ["Previous-set prefilling", "prefill"],
        ["Haptic feedback", "haptics"],
        ["Automatic rest timer", "autoRest"],
      ] as const).map(([label, key]) => <View key={key} style={[ui.card, ui.row]}>
        <Text style={[ui.text, { flex: 1 }]}>{label}</Text>
        <Switch accessibilityLabel={label} value={preferences[key]} onValueChange={(value) => save({ ...preferences, [key]: value })} />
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
