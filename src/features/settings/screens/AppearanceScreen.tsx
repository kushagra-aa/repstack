import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Action, ErrorMessage, useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

import { usePreferences } from "../hooks/usePreferences";
import type { Preferences } from "../services/preferences";

function ThemePreview({ theme }: { theme: Preferences["theme"] }) {
  const modes = theme === "system" ? ["dark", "light"] as const : [theme] as const;
  return <View accessible={false} importantForAccessibility="no-hide-descendants"
    style={{ flexDirection: "row", minHeight: 96, borderRadius: 10, overflow: "hidden" }}>
    {modes.map((mode) => {
      const light = mode === "light";
      return <View key={mode} style={{ flex: 1, padding: 7, gap: 6, justifyContent: "space-between",
        backgroundColor: light ? "#EEF0F3" : "#080808", borderWidth: 1, borderColor: light ? "#D4D4D8" : "#303034" }}>
        <View style={{ height: 6, width: "50%", borderRadius: 3, backgroundColor: light ? "#18181B" : "#F8F8F8" }} />
        <View style={{ gap: 4 }}>
          {[0, 1].map((row) => <View key={row} style={{ height: 13, borderRadius: 3,
            backgroundColor: light ? "#FFFFFF" : "#161616", borderWidth: 1, borderColor: light ? "#D4D4D8" : "#303034" }} />)}
        </View>
        <View style={{ height: 8, width: "65%", borderRadius: 3, backgroundColor: "#7E22CE" }} />
      </View>;
    })}
  </View>;
}

export function AppearanceScreen() {
  const { ui, colors } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error, save } = usePreferences();
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Back" secondary onPress={() => router.back()} />
      <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>Appearance</Text>
    </View>
    <ScrollView contentContainerStyle={ui.content}>
      <ErrorMessage message={error} />
      <View style={ui.row}>
        <Text style={[ui.title, { flex: 1, fontSize: 16 }]}>Theme</Text>
        <Text style={ui.subtitle}>Applies immediately</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {(["dark", "light", "system"] as const).map((theme) => <Pressable key={theme} accessibilityRole="radio"
          accessibilityState={{ checked: preferences.theme === theme }} onPress={() => save({ ...preferences, theme })}
          style={{ flex: 1, padding: 8, gap: 8, borderRadius: 14, backgroundColor: colors.surface,
            borderWidth: 2, borderColor: preferences.theme === theme ? colors.accent : colors.border }}>
          <ThemePreview theme={theme} />
          <Text style={ui.text}>{preferences.theme === theme ? "● " : "○ "}{theme[0].toUpperCase() + theme.slice(1)}</Text>
        </Pressable>)}
      </View>
      <View style={ui.card}>
        <Text style={[ui.text, { fontWeight: "700" }]}>Tactical Kinetic Contrast</Text>
        <Text style={ui.subtitle}>Dark uses near-black surfaces for low-glare training. Light uses cool concrete surfaces for bright daylight.</Text>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
