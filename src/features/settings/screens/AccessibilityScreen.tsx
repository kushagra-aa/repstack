import { useRouter } from "expo-router";
import { ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { useSystemReducedMotion } from "@/features/settings/components/MotionPreferencesProvider";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";

import { usePreferences } from "../hooks/usePreferences";

export function AccessibilityScreen() {
  const { ui } = useWorkoutUI();
  const router = useRouter();
  const systemReduced = useSystemReducedMotion();
  const { preferences, error, save } = usePreferences();
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Back" secondary onPress={() => router.back()} />
      <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>Accessibility</Text>
    </View>
    <ScrollView contentContainerStyle={ui.content}>
      <ErrorMessage message={error} />
      <Action title={`Handedness · ${preferences.handedness === "left" ? "Left" : "Right"}`} secondary onPress={() => router.push("/handedness")} />
      <View style={[ui.card, ui.row]}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={ui.text}>Reduced Motion</Text>
          <Text style={ui.subtitle}>Minimizes transitions while preserving completion feedback. System reduced motion is always respected.</Text>
          {systemReduced && <Text style={ui.subtitle}>Enabled by the system.</Text>}
        </View>
        <Switch accessibilityLabel="Reduced Motion" value={preferences.reducedMotion}
          onValueChange={(reducedMotion) => { save({ ...preferences, reducedMotion }); }} />
      </View>
    </ScrollView>
  </SafeAreaView>;
}
