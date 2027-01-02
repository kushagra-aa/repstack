import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";

import { ReportingDateFilter } from "../components/ReportingDateFilter";
import { inRange, recordHistory, resolveFilter, type ReportingFilter } from "../services/reporting.metrics";
import { getReportingSets } from "../services/reporting.repository";

export function RecordHistoryScreen() {
  const { ui } = useWorkoutUI();
  const router = useRouter();
  const { exerciseId } = useLocalSearchParams<{ exerciseId?: string }>();
  const { preferences, error: settingsError } = usePreferences();
  const [records, setRecords] = useState<ReturnType<typeof recordHistory>>([]);
  const [filter, setFilter] = useState<ReportingFilter>({ preset: "all" });
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setRecords(recordHistory(getReportingSets())); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load record history."); }
  }, []));
  const range = resolveFilter(filter);
  const visible = records.filter((record) => (!exerciseId || record.exerciseId === exerciseId) &&
    (!range || inRange(record.startedAt, range))).reverse();
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>PR history</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    <ScrollView contentContainerStyle={ui.content}>
      {exerciseId && <Text style={ui.subtitle}>Exercise · {records.find((record) => record.exerciseId === exerciseId)?.exerciseName ?? "Unavailable"}</Text>}
      <ReportingDateFilter value={filter} onChange={setFilter} />
      {!visible.length && <Text style={ui.subtitle}>No personal records in this range.</Text>}
      {visible.map((record) => <Pressable key={`${record.workoutId}:${record.exerciseId}`} accessibilityRole="button"
        style={ui.card} onPress={() => router.push({ pathname: "/workout-detail", params: { id: record.workoutId } })}>
        <Text style={ui.title}>{record.exerciseName}</Text>
        <Text style={ui.text}>{formatWeight(record.maxWeightKg, preferences.weightUnit)} {preferences.weightUnit} × {record.maxWeightReps} reps</Text>
        <Text style={ui.subtitle}>{new Date(record.startedAt).toLocaleDateString()} · View workout</Text>
      </Pressable>)}
    </ScrollView>
  </SafeAreaView>;
}
