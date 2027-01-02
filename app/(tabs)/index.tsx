import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";
import { getProgress } from "@/features/progress/services/progress.repository";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";
import { listWorkoutHistory } from "@/features/workouts/repositories/history.repository";
import { getActiveWorkout, startWorkout } from "@/features/workouts/repositories/workout.repository";

export default function HomeScreen() {
  const { ui } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [active, setActive] = useState<ReturnType<typeof getActiveWorkout>>(null);
  const [recent, setRecent] = useState<ReturnType<typeof listWorkoutHistory>>([]);
  const [progress, setProgress] = useState<ReturnType<typeof getProgress> | null>(null);
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try {
      setActive(getActiveWorkout()); setRecent(listWorkoutHistory().slice(0, 3));
      setProgress(getProgress(preferences.weeklyTarget)); setError(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load dashboard."); }
  }, [preferences.weeklyTarget]));

  function openWorkout() {
    try { startWorkout(); router.push("/workout"); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not start workout."); }
  }

  return <SafeAreaView style={ui.screen} edges={["top", "left", "right"]}>
    <ScrollView contentContainerStyle={ui.content}>
      <Text style={ui.title}>RepStack</Text>
      <ErrorMessage message={error ?? settingsError} />
      <View style={ui.card}>
        <Text style={ui.title}>{active ? "Workout in progress" : "Start a workout"}</Text>
        <Text style={ui.subtitle}>{active ? active.name : "Log exercises and sets on your device."}</Text>
        <Action title={active ? "Resume workout" : "Start workout"} onPress={openWorkout} />
      </View>
      {progress && <View style={ui.card}>
        <Text style={ui.title}>Weekly consistency</Text>
        <Text style={ui.text}>{progress.weeklyCount} / {preferences.weeklyTarget} workouts</Text>
        <Text style={ui.subtitle}>Current streak · {progress.current} weeks</Text>
      </View>}
      {progress?.latest && <View style={ui.card}>
        <Text style={ui.subtitle}>Latest personal record</Text>
        <Text style={ui.title}>{progress.latest.exerciseName}</Text>
        <Text style={ui.text}>{formatWeight(progress.latest.weightKg, preferences.weightUnit)} {preferences.weightUnit} × {progress.latest.reps}</Text>
      </View>}
      <Text style={ui.title}>Recent workouts</Text>
      {recent.length === 0 && <Text style={ui.subtitle}>Completed workouts will appear here.</Text>}
      {recent.map(({ workout, setCount, reps }) => <Pressable key={workout.id} style={ui.card} accessibilityRole="button"
        onPress={() => router.push({ pathname: "/workout-detail", params: { id: workout.id } })}>
        <Text style={ui.text}>{workout.name}</Text>
        <Text style={ui.subtitle}>{setCount} sets · {reps} reps</Text>
      </Pressable>)}
      <Action title="Workout history" secondary onPress={() => router.push("/workouts")} />
    </ScrollView>
  </SafeAreaView>;
}
