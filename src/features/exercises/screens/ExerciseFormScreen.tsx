import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";

import { getExercise, saveExercise } from "../exercise.repository";

export function ExerciseFormScreen() {
  const { colors, ui } = useWorkoutUI();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [initial] = useState(() => {
    try {
      const exercise = id ? getExercise(id) : null;
      if (id && !exercise?.isCustom) throw new Error("Custom exercise was not found.");
      return { exercise, error: null };
    } catch (cause) {
      return { exercise: null, error: cause instanceof Error ? cause.message : "Could not load exercise." };
    }
  });
  const [name, setName] = useState(initial.exercise?.name ?? "");
  const [muscle, setMuscle] = useState(initial.exercise?.muscle ?? "");
  const [equipment, setEquipment] = useState(initial.exercise?.equipment ?? "");
  const [error, setError] = useState(initial.error);
  function save() {
    try { saveExercise({ name, muscle, equipment }, id); router.back(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save exercise."); }
  }
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>{id ? "Edit custom exercise" : "Create custom exercise"}</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ScrollView contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
      <ErrorMessage message={error} />
      <Text style={ui.text}>Exercise name</Text>
      <TextInput accessibilityLabel="Exercise name" value={name} onChangeText={setName} maxLength={100}
        placeholder="e.g. Cable row" placeholderTextColor={colors.muted} style={ui.input} />
      <Text style={ui.text}>Muscle group</Text>
      <TextInput accessibilityLabel="Muscle group" value={muscle} onChangeText={setMuscle} maxLength={60}
        placeholder="e.g. Back" placeholderTextColor={colors.muted} style={ui.input} />
      <Text style={ui.text}>Equipment</Text>
      <TextInput accessibilityLabel="Equipment" value={equipment} onChangeText={setEquipment} maxLength={60}
        placeholder="e.g. Cable" placeholderTextColor={colors.muted} style={ui.input} />
      <Text style={ui.subtitle}>Tracking · Weight and repetitions</Text>
      <Action title="Save exercise" disabled={!!initial.error} onPress={save} />
    </ScrollView>
  </SafeAreaView>;
}
