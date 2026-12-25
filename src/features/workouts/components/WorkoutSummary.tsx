import { Text, View } from "react-native";

import { formatDuration, formatVolume, workoutTotals } from "../services/workout.metrics";
import { ui } from "./WorkoutUI";

export function WorkoutSummary({ startedAt, endedAt, sets }: {
  startedAt: number; endedAt: number | null; sets: { completed: boolean; weightKg: number | null; reps: number | null }[];
}) {
  const totals = workoutTotals(startedAt, endedAt, sets);
  const metrics = [
    ["Duration", formatDuration(totals.durationSeconds)],
    ["Completed sets", String(totals.sets)],
    ["Repetitions", String(totals.reps)],
    ["Volume", `${formatVolume(totals.volume)} kg`],
  ];
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
    {metrics.map(([label, value]) => <View key={label} style={[ui.card, { flexGrow: 1, flexBasis: "46%", gap: 4 }]}>
      <Text style={ui.subtitle}>{label}</Text>
      <Text style={ui.title}>{value}</Text>
    </View>)}
  </View>;
}
