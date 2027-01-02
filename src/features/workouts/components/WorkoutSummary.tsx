import { Text, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";

import { formatDuration, workoutTotals } from "../services/workout.metrics";


export function WorkoutSummary({ startedAt, endedAt, sets }: {
  startedAt: number; endedAt: number | null; sets: { completed: boolean; weightKg: number | null; reps: number | null; parentSetId?: string | null }[];
}) {
  const { ui } = useWorkoutUI();
  const totals = workoutTotals(startedAt, endedAt, sets);
  const { preferences } = usePreferences();
  const metrics = [
    ["Duration", formatDuration(totals.durationSeconds)],
    ["Completed sets", String(totals.sets)],
    ["Repetitions", String(totals.reps)],
    ["Volume", `${formatWeight(totals.volume, preferences.weightUnit)} ${preferences.weightUnit}`],
  ];
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
    {metrics.map(([label, value]) => <View key={label} style={[ui.card, { flexGrow: 1, flexBasis: "46%", gap: 4 }]}>
      <Text style={ui.subtitle}>{label}</Text>
      <Text style={ui.title}>{value}</Text>
    </View>)}
  </View>;
}
