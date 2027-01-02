import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";

import { Action, ErrorMessage } from "../components/WorkoutUI";
import { listWorkoutHistory } from "../repositories/history.repository";
import { formatDuration, workoutTotals } from "../services/workout.metrics";

export function WorkoutHistoryScreen({ tab = false }: { tab?: boolean }) {
  const { ui } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [rows, setRows] = useState<ReturnType<typeof listWorkoutHistory>>([]);
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setRows(listWorkoutHistory()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load history."); }
  }, []));
  return <SafeAreaView style={ui.screen} edges={tab ? ["top", "left", "right"] : ["top", "bottom", "left", "right"]}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Workout history</Text>
      {!tab && <Action title="Back" secondary onPress={() => router.back()} />}
    </View>
    <ErrorMessage message={error ?? settingsError} />
    <ScrollView contentContainerStyle={ui.content}>
      {!error && rows.length === 0 && <Text style={ui.subtitle}>Completed workouts will appear here.</Text>}
      {rows.map(({ workout, setCount, reps, volume }) => {
        const duration = workoutTotals(workout.startedAt, workout.endedAt, []).durationSeconds;
        return <Pressable key={workout.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/workout-detail", params: { id: workout.id } })} style={ui.card}>
          <Text style={ui.title}>{workout.name}</Text>
          <Text style={ui.subtitle}>{new Date(workout.startedAt).toLocaleString()}</Text>
          <Text style={ui.text}>{formatDuration(duration)} · {setCount} sets · {reps} reps</Text>
          <Text style={ui.subtitle}>{formatWeight(volume, preferences.weightUnit)} {preferences.weightUnit} volume</Text>
        </Pressable>;
      })}
    </ScrollView>
  </SafeAreaView>;
}
