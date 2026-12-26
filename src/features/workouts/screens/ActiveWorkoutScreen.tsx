import { useCallback, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";
import { SetRow } from "../components/SetRow";
import { Action, colors, ErrorMessage, ui } from "../components/WorkoutUI";
import * as repository from "../repositories/workout.repository";
import { saveSet } from "../services/workout.service";
import { formatDuration, workoutTotals } from "../services/workout.metrics";

export function ActiveWorkoutScreen() {
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [workout, setWorkout] = useState<ReturnType<typeof repository.getActiveWorkout>>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    try { setWorkout(repository.getActiveWorkout()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load workout."); }
  }, []);

  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  function mutate(action: () => void) {
    try {
      action();
      setWorkout(repository.getActiveWorkout());
      setError(null);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save workout.");
      return false;
    }
  }

  function finish() {
    if (!workout) return;
    const allSets = workout.entries.flatMap((entry) => entry.sets);
    const hasCompleted = allSets.some((set) => set.completed);
    const incomplete = allSets.some((set) => !set.completed);
    const discard = !hasCompleted;
    const totals = workoutTotals(workout.startedAt, Date.now(), allSets);
    const complete = () => {
      if (mutate(() => repository.finishWorkout(workout.id, discard))) {
        if (discard) router.replace("/");
        else router.replace({ pathname: "/workout-complete", params: { id: workout.id } });
      }
    };
    Alert.alert(
      discard ? "Discard workout?" : "Finish workout?",
      discard ? "There are no completed sets. This workout will be discarded." :
        `${formatDuration(totals.durationSeconds)} · ${totals.sets} sets · ${totals.reps} reps · ${formatWeight(totals.volume, preferences.weightUnit)} ${preferences.weightUnit}` +
          (incomplete ? "\nIncomplete sets will be kept but excluded from totals." : ""),
      [{ text: "Cancel", style: "cancel" }, { text: discard ? "Discard" : "Finish", style: discard ? "destructive" : "default", onPress: complete }],
    );
  }

  function confirmRemove(title: string, message: string, action: () => void) {
    Alert.alert(title, message, [{ text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => { mutate(action); } }]);
  }

  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Minimize" secondary onPress={() => router.replace("/")} />
      <View style={{ flex: 1 }}>
        <Text style={[ui.text, { fontWeight: "700" }]} numberOfLines={1}>{workout?.name ?? "Workout"}</Text>
        <Text style={ui.subtitle}>Active workout</Text>
      </View>
      <Action title="Finish" onPress={finish} disabled={!workout} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    {!workout ? <View style={ui.content}>
      <Text style={ui.subtitle}>No active workout.</Text>
      <Action title="Back to Home" onPress={() => router.replace("/")} />
    </View> : <ScrollView contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
      {workout.entries.length === 0 && <View style={[ui.card, { alignItems: "center", paddingVertical: 32 }]}>
        <Text style={ui.title}>Ready to lift</Text>
        <Text style={ui.subtitle}>Add your first exercise to start logging sets.</Text>
      </View>}
      {workout.entries.map((entry) => <View key={entry.id} style={ui.card}>
        <View style={ui.row}>
          <View style={{ flex: 1 }}>
            <Text style={ui.title}>{entry.exercise.name}</Text>
            <Text style={ui.subtitle}>{entry.exercise.equipment} · {entry.exercise.muscle}</Text>
          </View>
          <Action title="Remove" secondary onPress={() => confirmRemove("Remove exercise?",
            "This removes the exercise and its sets from this workout.", () => repository.removeExercise(workout.id, entry.id))} />
        </View>
        <Text style={ui.subtitle}>Set · Weight ({preferences.weightUnit}) · Reps · Complete</Text>
        {entry.sets.map((set, index) => <View key={set.id}>
          {entry.previous?.sets[index] && <Text style={ui.subtitle}>
            Previous · {formatWeight(entry.previous.sets[index].weightKg ?? 0, preferences.weightUnit)} {preferences.weightUnit} × {entry.previous.sets[index].reps}
          </Text>}
          <SetRow key={preferences.weightUnit} record={set} index={index} unit={preferences.weightUnit}
          save={(values) => {
            const saved = mutate(() => saveSet(workout.id, entry.id, set.id, values));
            if (saved && values.completed && !set.completed && preferences.haptics) {
              void import("expo-haptics").then((haptics) => haptics.selectionAsync()).catch(() => {});
            }
            return saved;
          }}
          remove={() => confirmRemove("Remove set?", "This set will be removed from the workout.",
            () => repository.removeSet(workout.id, entry.id, set.id))} />
        </View>)}
        <Action title="+ Add set" secondary onPress={() => { mutate(() => repository.addSet(workout.id, entry.id)); }} />
      </View>)}
      <Action title="+ Add exercise" onPress={() => router.push("/exercise-picker")} />
    </ScrollView>}
  </SafeAreaView>;
}
