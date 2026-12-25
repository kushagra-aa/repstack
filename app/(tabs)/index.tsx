import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";

import { Action, ErrorMessage, ui } from "@/features/workouts/components/WorkoutUI";
import { getActiveWorkout, startWorkout } from "@/features/workouts/repositories/workout.repository";

export default function HomeScreen() {
  const router = useRouter();
  const [active, setActive] = useState<ReturnType<typeof getActiveWorkout>>(null);
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setActive(getActiveWorkout()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load workout."); }
  }, []));

  function openWorkout() {
    try {
      startWorkout();
      router.push("/workout");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not start workout."); }
  }

  return <View style={ui.screen}>
    <View style={ui.content}>
      <Text style={ui.title}>RepStack</Text>
      <ErrorMessage message={error} />
      <View style={ui.card}>
        <Text style={ui.title}>{active ? "Workout in progress" : "Start a workout"}</Text>
        <Text style={ui.subtitle}>{active ? active.name : "Log exercises and sets on your device."}</Text>
        <Action title={active ? "Resume workout" : "Start workout"} onPress={openWorkout} />
      </View>
      <Action title="Workout history" secondary onPress={() => router.push("/workouts")} />
    </View>
  </View>;
}
