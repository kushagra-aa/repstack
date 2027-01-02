import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";

import { usePreferences } from "../hooks/usePreferences";
import type { Preferences } from "../services/preferences";

function LayoutPreview({ side }: { side: Preferences["handedness"] }) {
  const { colors } = useWorkoutUI();
  const left = side === "left";
  return <View accessible={false} importantForAccessibility="no-hide-descendants"
    style={{ backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 8, gap: 12 }}>
    <View style={{ height: 8, width: "55%", backgroundColor: colors.muted, borderRadius: 3 }} />
    {[0, 1].map((row) => <View key={row} style={{ flexDirection: left ? "row" : "row-reverse", gap: 5, alignItems: "center",
      padding: 5, borderRadius: 7, backgroundColor: colors.surface }}>
      <View style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: row === 0 ? colors.green : colors.border }} />
      <View style={{ height: 8, flex: 1, borderRadius: 3, backgroundColor: colors.border }} />
    </View>)}
    <View style={{ flexDirection: left ? "row" : "row-reverse", gap: 5 }}>
      <View style={{ flex: 1, minHeight: 24, backgroundColor: "#7E22CE", borderRadius: 5, justifyContent: "center" }}>
        <Text style={{ color: "#FFFFFF", fontSize: 10, textAlign: "center" }}>Finish</Text>
      </View>
      <View style={{ width: 20, borderRadius: 5, backgroundColor: colors.surface }} />
    </View>
  </View>;
}

export function HandednessScreen() {
  const { colors, ui, color } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error, save } = usePreferences();
  const [selected, setSelected] = useState<Preferences["handedness"] | null>(null);
  const side = selected ?? preferences.handedness;
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Back" secondary onPress={() => router.back()} />
      <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>Handedness</Text>
    </View>
    <ScrollView contentContainerStyle={ui.content}>
      <Text style={ui.subtitle}>Compare set completion controls, keypad Done and workout actions for one-handed logging.</Text>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {(["left", "right"] as const).map((option) => <Pressable key={option} accessibilityRole="radio"
          accessibilityLabel={option === "left" ? "Left-Handed" : "Right-Handed"} accessibilityState={{ checked: side === option }}
          onPress={() => setSelected(option)} style={{ flex: 1, padding: 10, gap: 10, borderRadius: 16,
            backgroundColor: color("#111113"), borderWidth: 2, borderColor: side === option ? colors.accent : colors.border }}>
          <Text style={ui.text}>{side === option ? "● " : "○ "}{option === "left" ? "Left-Handed" : "Right-Handed"}</Text>
          <LayoutPreview side={option} />
          <Text style={ui.subtitle}>Checks and primary actions on the {option}.</Text>
        </Pressable>)}
      </View>
      <ErrorMessage message={error} />
    </ScrollView>
    <View style={{ padding: 16 }}>
      <Action title={side === preferences.handedness ? `Keep ${side === "left" ? "Left" : "Right"}-Handed Layout` :
        `Apply ${side === "left" ? "Left" : "Right"}-Handed Layout`}
        onPress={() => {
          if (side === preferences.handedness || save({ ...preferences, handedness: side })) router.back();
        }} />
    </View>
  </SafeAreaView>;
}
