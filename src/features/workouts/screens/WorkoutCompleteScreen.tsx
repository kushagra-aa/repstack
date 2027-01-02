import { Check } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useThemedStyles } from "@/theme/ThemeProvider";
import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";

import { Action, colors, ErrorMessage } from "../components/WorkoutUI";
import { getWorkoutDetail } from "../repositories/history.repository";
import { formatDuration, workoutTotals } from "../services/workout.metrics";

export function WorkoutCompleteScreen() {
  const { colors, ui } = useWorkoutUI();
  const styles = useThemedStyles(baseStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { preferences } = usePreferences();
  const [result] = useState(() => {
    try { return { workout: id ? getWorkoutDetail(id) : null, error: null }; }
    catch (cause) { return { workout: null, error: cause instanceof Error ? cause.message : "Could not load summary." }; }
  });
  const workout = result.workout;
  const totals = workout ? workoutTotals(workout.startedAt, workout.endedAt, workout.entries.flatMap((entry) => entry.sets)) : null;
  const metrics = workout && totals ? [
    ["Total duration", formatDuration(totals.durationSeconds)],
    ["Exercises", String(workout.entries.filter((entry) => entry.sets.some((set) => set.completed)).length)],
    ["Sets · Reps", `${totals.sets} · ${totals.reps}`],
    ["Total volume", `${formatWeight(totals.volume, preferences.weightUnit)} ${preferences.weightUnit}`],
  ] : [];

  return <SafeAreaView style={ui.screen}>
    <ScrollView contentContainerStyle={styles.content}>
      {workout && <View style={styles.hero}>
        <View accessible={false} importantForAccessibility="no-hide-descendants" style={styles.ring}>
          <View style={styles.innerRing}><Check size={34} color={colors.green} /></View>
        </View>
        <Text style={styles.eyebrow}>Session logged</Text>
        <Text accessibilityRole="header" style={styles.heading}>Workout completed</Text>
        <Text style={[ui.subtitle, styles.center]}>{workout.name}</Text>
      </View>}
      <ErrorMessage message={result.error ?? (!workout ? "Workout was not found." : null)} />
      {workout && <View style={styles.grid}>
        {metrics.map(([label, value]) => <View key={label} style={styles.metric}>
          <Text style={ui.subtitle}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>)}
      </View>}
    </ScrollView>
    <View style={styles.actions}>
      <Action title="Done" onPress={() => router.replace("/")} />
      {workout && <Action title="View details" secondary onPress={() => router.replace({ pathname: "/workout-detail", params: { id } })} />}
    </View>
  </SafeAreaView>;
}

const baseStyles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: "center", padding: 20, gap: 24 },
  hero: { alignItems: "center", gap: 8 },
  ring: { width: 96, height: 96, borderRadius: 48, borderWidth: 1, borderColor: "#10B98166", alignItems: "center", justifyContent: "center", marginBottom: 8 },
  innerRing: { width: 80, height: 80, borderRadius: 40, borderWidth: 1, borderColor: "#10B98199", backgroundColor: "#10271F", alignItems: "center", justifyContent: "center" },
  eyebrow: { color: colors.green, fontSize: 12, fontWeight: "700", letterSpacing: 2, textTransform: "uppercase" },
  heading: { color: colors.text, fontSize: 30, fontWeight: "800", textAlign: "center", textTransform: "uppercase" },
  center: { textAlign: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metric: { flexGrow: 1, flexBasis: "45%", backgroundColor: "#111113", borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 16, gap: 6 },
  value: { color: colors.text, fontSize: 23, fontWeight: "700", fontVariant: ["tabular-nums"] },
  actions: { paddingHorizontal: 20, paddingBottom: 12, gap: 10 },
});
