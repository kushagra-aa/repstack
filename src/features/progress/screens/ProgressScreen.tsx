import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";
import { formatDuration } from "@/features/workouts/services/workout.metrics";

import { getProgress } from "../services/progress.repository";
import { getWorkoutSummary } from "../services/reporting.repository";
import { ReportingDateFilter } from "../components/ReportingDateFilter";
import { resolveFilter, type ReportingFilter } from "../services/reporting.metrics";

export function ProgressScreen() {
  const { ui } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [progress, setProgress] = useState<ReturnType<typeof getProgress> | null>(null);
  const [summary, setSummary] = useState<ReturnType<typeof getWorkoutSummary> | null>(null);
  const [filter, setFilter] = useState<ReportingFilter>({ preset: "all" });
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setProgress(getProgress(preferences.weeklyTarget)); setSummary(getWorkoutSummary(resolveFilter(filter))); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load progress."); }
  }, [preferences.weeklyTarget, filter]));
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Progress</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    <ScrollView contentContainerStyle={ui.content}>
      <ReportingDateFilter value={filter} onChange={setFilter} />
      <Action title="Exercise history" secondary onPress={() => router.push("/exercise-report")} />
      <Action title="Body progress" secondary onPress={() => router.push("/body-report")} />
      <Action title="PR history" secondary onPress={() => router.push("/record-history")} />
      <Action title="Consistency report" secondary onPress={() => router.push("/consistency-report")} />
      <Action title="Workout list and calendar" secondary onPress={() => router.push("/workout-report")} />
      {summary && <View style={ui.card}>
        <Text style={ui.title}>Workout analytics</Text>
        {summary.workouts === 0 ? <Text style={ui.subtitle}>No completed workouts in this range.</Text> :
          <View style={[ui.row, { flexWrap: "wrap" }]}>
            {[
              ["Workouts", String(summary.workouts)],
              ["Duration", formatDuration(summary.durationSeconds)],
              ["Sets", String(summary.sets)],
              ["Repetitions", String(summary.reps)],
              ["Volume", `${formatWeight(summary.volumeKg, preferences.weightUnit)} ${preferences.weightUnit}`],
            ].map(([label, value]) => <View key={label} style={[ui.card, { flexGrow: 1, flexBasis: "44%" }]}>
              <Text style={ui.subtitle}>{label}</Text>
              <Text style={ui.text}>{value}</Text>
            </View>)}
          </View>}
      </View>}
      {progress && <>
        <View style={ui.card}>
          <Text style={ui.title}>Weekly consistency</Text>
          <Text style={ui.text}>{progress.weeklyCount} / {preferences.weeklyTarget} workouts this week</Text>
          <Text style={ui.subtitle}>Current streak · {progress.current} weeks</Text>
          <Text style={ui.subtitle}>Longest streak · {progress.longest} weeks</Text>
        </View>
        <Text style={ui.title}>Personal records</Text>
        <Text style={ui.subtitle}>All time</Text>
        {progress.records.length === 0 && <Text style={ui.subtitle}>Complete a workout to establish a record.</Text>}
        {progress.records.map((record) => <View key={record.exerciseId} style={ui.card}>
          <Text style={ui.text}>{record.exerciseName}</Text>
          <Text style={ui.title}>{formatWeight(record.weightKg, preferences.weightUnit)} {preferences.weightUnit} × {record.reps}</Text>
          <Text style={ui.subtitle}>{new Date(record.endedAt).toLocaleDateString()}</Text>
          <Action title="Exercise history" secondary onPress={() => router.push({ pathname: "/exercise-report", params: { id: record.exerciseId } })} />
        </View>)}
      </>}
    </ScrollView>
  </SafeAreaView>;
}
