import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { Action, ErrorMessage, ui } from "../components/WorkoutUI";
import { WorkoutSummary } from "../components/WorkoutSummary";
import { getWorkoutDetail } from "../repositories/history.repository";

export function WorkoutCompleteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [result] = useState(() => {
    try { return { workout: id ? getWorkoutDetail(id) : null, error: null }; }
    catch (cause) { return { workout: null, error: cause instanceof Error ? cause.message : "Could not load summary." }; }
  });
  const workout = result.workout;
  return <SafeAreaView style={ui.screen}>
    <ScrollView contentContainerStyle={ui.content}>
      <Text style={ui.title}>Workout completed</Text>
      <ErrorMessage message={result.error} />
      {workout && <>
        <Text style={ui.subtitle}>{workout.name}</Text>
        <WorkoutSummary startedAt={workout.startedAt} endedAt={workout.endedAt} sets={workout.entries.flatMap((entry) => entry.sets)} />
        <Action title="View details" secondary onPress={() => router.replace({ pathname: "/workout-detail", params: { id } })} />
      </>}
      <Action title="Done" onPress={() => router.replace("/")} />
    </ScrollView>
  </SafeAreaView>;
}
