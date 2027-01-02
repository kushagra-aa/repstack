import { useState } from "react";
import { Linking, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { Action, ErrorMessage, useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

import { getExerciseInformation } from "../catalogue/information";
import { getExercise, setExercisePreference } from "../exercise.repository";

export function ExerciseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { ui, colors } = useWorkoutUI();
  const [initial] = useState(() => {
    try { return { exercise: id ? getExercise(id) : null, error: null }; }
    catch (cause) { return { exercise: null, error: cause instanceof Error ? cause.message : "Could not load exercise." }; }
  });
  const [exercise, setExercise] = useState(initial.exercise);
  const [error, setError] = useState(initial.error);
  const info = exercise && !exercise.isCustom ? getExerciseInformation(exercise.id) : null;

  function favorite() {
    if (!exercise) return;
    try {
      setExercisePreference(exercise.id, "favorite", !exercise.favorite);
      setExercise({ ...exercise, favorite: !exercise.favorite });
      setError(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update exercise."); }
  }

  function openLink(url: string) {
    void Linking.openURL(url).catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : "Could not open source link.");
    });
  }

  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Back" secondary onPress={() => router.back()} />
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={ui.title}>{exercise?.name ?? "Exercise details"}</Text>
        {exercise && <Text style={ui.subtitle}>{exercise.isCustom ? "Custom" : "Built-in"} · {exercise.equipment}</Text>}
      </View>
    </View>
    <ScrollView contentContainerStyle={ui.content}>
      <ErrorMessage message={error} />
      {!exercise ? <Text style={ui.subtitle}>Exercise not found.</Text> : <>
        <Action title={exercise.favorite ? "Remove from favorites" : "Add to favorites"} secondary onPress={favorite} />
        <View style={ui.card}>
          <Text accessibilityRole="header" style={ui.text}>Overview</Text>
          <View style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={ui.subtitle}>Equipment</Text>
              <Text style={ui.text}>{exercise.equipment}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={ui.subtitle}>Tracking type</Text>
              <Text style={ui.text}>Weight + Reps</Text>
            </View>
          </View>
          <Text style={[ui.subtitle, { color: colors.accent }]}>Primary muscles</Text>
          <Text style={ui.text}>{info?.primaryMuscles.join(", ") || exercise.muscle}</Text>
          {info && info.secondaryMuscles.length > 0 && <>
            <Text style={ui.subtitle}>Secondary muscles</Text>
            <Text style={ui.text}>{info.secondaryMuscles.join(", ")}</Text>
          </>}
        </View>
        {info ? <>
          <View style={ui.card}>
            <Text accessibilityRole="header" style={ui.text}>Execution cues</Text>
            {info.notes.map((note, index) => <Text key={index} style={ui.text}>{index + 1}. {note}</Text>)}
          </View>
          <View style={ui.card}>
            <Text accessibilityRole="header" style={ui.text}>Source and license</Text>
            <Text style={ui.subtitle}>wger · {info.sourceName}</Text>
            <Text style={ui.subtitle}>Text by {info.authors.join(", ")} · {info.license}</Text>
            <Text style={ui.subtitle}>Muscle data by {info.metadataAuthor} · {info.metadataLicense}</Text>
            <Text style={ui.subtitle}>Cues adapted and supplemented by RepStack under the text license above. Muscle data retains its respective license.</Text>
            <Action title="View wger source" secondary onPress={() => openLink(info.sourceUrl)} />
            <Action title={info.license + " license"} secondary onPress={() => openLink(info.licenseUrl)} />
            {info.metadataLicenseUrl !== info.licenseUrl &&
              <Action title={info.metadataLicense + " muscle data license"} secondary onPress={() => openLink(info.metadataLicenseUrl)} />}
          </View>
        </> : <View style={ui.card}>
          <Text style={ui.subtitle}>No execution notes are available for this exercise.</Text>
        </View>}
      </>}
    </ScrollView>
  </SafeAreaView>;
}
