import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppDialog } from "@/components/overlays/AppDialog";
import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";

import { Action, ErrorMessage } from "../components/WorkoutUI";
import { WorkoutSummary } from "../components/WorkoutSummary";
import { deleteWorkout, getWorkoutDetail } from "../repositories/history.repository";
import { groupSupersets } from "../services/supersets";
import { groupDropSets } from "../services/drop-sets";

export function WorkoutDetailScreen() {
  const { ui } = useWorkoutUI();
  const alert = useAppDialog();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [workout, setWorkout] = useState<ReturnType<typeof getWorkoutDetail>>(null);
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setWorkout(id ? getWorkoutDetail(id) : null); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load workout."); }
  }, [id]));

  function remove() {
    alert("Delete workout?", "This workout will be removed from history.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => {
        try { deleteWorkout(id); router.replace("/workouts"); }
        catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete workout."); }
      } },
    ]);
  }
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Workout details</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    <ScrollView contentContainerStyle={ui.content}>
      {!workout ? <Text style={ui.subtitle}>Workout unavailable.</Text> : <>
        <Text style={ui.title}>{workout.name}</Text>
        <Text style={ui.subtitle}>{new Date(workout.startedAt).toLocaleString()}</Text>
        <WorkoutSummary startedAt={workout.startedAt} endedAt={workout.endedAt} sets={workout.entries.flatMap((entry) => entry.sets)} />
        {groupSupersets(workout.entries).map((group) => <View key={group[0].id} style={ui.card}>
          {group.length > 1 && <Text style={ui.title}>Superset</Text>}
          {Array.from({ length: Math.max(...group.map((entry) => groupDropSets(entry.sets).length)) }, (_, index) =>
            <View key={index}>
              {group.length > 1 && <Text style={ui.subtitle}>Round {index + 1}</Text>}
              {group.map((entry) => groupDropSets(entry.sets)[index]?.map((set, dropIndex) => <Text key={set.id} style={ui.text}>
                {entry.exercise.name} · {dropIndex ? `Drop ${dropIndex}` : `Set ${index + 1}`} · {set.weightKg === null ? "—" : formatWeight(set.weightKg, preferences.weightUnit)} {preferences.weightUnit} × {set.reps ?? "—"} reps · {set.completed ? "Complete" : "Incomplete"}
              </Text>))}
            </View>)}
        </View>)}
        <Action title="Edit workout" onPress={() => router.push({ pathname: "/workout-edit", params: { id } })} />
        <Action title="Delete workout" secondary onPress={remove} />
      </>}
    </ScrollView>
  </SafeAreaView>;
}
