import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";
import { Action, ErrorMessage, ui } from "@/features/workouts/components/WorkoutUI";
import { getProgress } from "../services/progress.repository";

export function ProgressScreen() {
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [progress, setProgress] = useState<ReturnType<typeof getProgress> | null>(null);
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setProgress(getProgress(preferences.weeklyTarget)); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load progress."); }
  }, [preferences.weeklyTarget]));
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Progress</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    <ScrollView contentContainerStyle={ui.content}>
      {progress && <>
        <View style={ui.card}>
          <Text style={ui.title}>Weekly consistency</Text>
          <Text style={ui.text}>{progress.weeklyCount} / {preferences.weeklyTarget} workouts this week</Text>
          <Text style={ui.subtitle}>Current streak · {progress.current} weeks</Text>
          <Text style={ui.subtitle}>Longest streak · {progress.longest} weeks</Text>
        </View>
        <Text style={ui.title}>Personal records</Text>
        {progress.records.length === 0 && <Text style={ui.subtitle}>Complete a workout to establish a record.</Text>}
        {progress.records.map((record) => <View key={record.exerciseId} style={ui.card}>
          <Text style={ui.text}>{record.exerciseName}</Text>
          <Text style={ui.title}>{formatWeight(record.weightKg, preferences.weightUnit)} {preferences.weightUnit} × {record.reps}</Text>
          <Text style={ui.subtitle}>{new Date(record.endedAt).toLocaleDateString()}</Text>
        </View>)}
      </>}
    </ScrollView>
  </SafeAreaView>;
}
