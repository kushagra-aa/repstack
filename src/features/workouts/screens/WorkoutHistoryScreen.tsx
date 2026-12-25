import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { Action, ErrorMessage, ui } from "../components/WorkoutUI";
import { listWorkoutHistory } from "../repositories/history.repository";
import { formatDuration, formatVolume, workoutTotals } from "../services/workout.metrics";

export function WorkoutHistoryScreen() {
  const router = useRouter();
  const [rows, setRows] = useState<ReturnType<typeof listWorkoutHistory>>([]);
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setRows(listWorkoutHistory()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load history."); }
  }, []));
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Workout history</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error} />
    <ScrollView contentContainerStyle={ui.content}>
      {!error && rows.length === 0 && <Text style={ui.subtitle}>Completed workouts will appear here.</Text>}
      {rows.map(({ workout, setCount, reps, volume }) => {
        const duration = workoutTotals(workout.startedAt, workout.endedAt, []).durationSeconds;
        return <Pressable key={workout.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/workout-detail", params: { id: workout.id } })} style={ui.card}>
          <Text style={ui.title}>{workout.name}</Text>
          <Text style={ui.subtitle}>{new Date(workout.startedAt).toLocaleString()}</Text>
          <Text style={ui.text}>{formatDuration(duration)} · {setCount} sets · {reps} reps</Text>
          <Text style={ui.subtitle}>{formatVolume(volume)} kg volume</Text>
        </Pressable>;
      })}
    </ScrollView>
  </SafeAreaView>;
}
