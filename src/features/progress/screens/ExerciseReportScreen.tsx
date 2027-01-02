import { useCallback, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { useModalAnimation } from "@/features/settings/components/MotionPreferencesProvider";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { displayWeight, formatWeight } from "@/features/settings/services/preferences";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";

import { ReportingDateFilter } from "../components/ReportingDateFilter";
import { ProgressionChart } from "../components/ProgressionChart";
import { exerciseReports, inRange, resolveFilter, type ReportingFilter } from "../services/reporting.metrics";
import { getReportingSets } from "../services/reporting.repository";

export function ExerciseReportScreen() {
  const { colors, ui } = useWorkoutUI();
  const modalAnimation = useModalAnimation("slide");
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { preferences, error: settingsError } = usePreferences();
  const [sessions, setSessions] = useState<ReturnType<typeof exerciseReports>>([]);
  const [selected, setSelected] = useState<string | null>(id ?? null);
  const [filter, setFilter] = useState<ReportingFilter>({ preset: "all" });
  const [metric, setMetric] = useState<"weight" | "reps" | "volume">("weight");
  const [picker, setPicker] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try {
      const next = exerciseReports(getReportingSets());
      setSessions(next);
      setSelected((old) => old && next.some((session) => session.exerciseId === old) ? old : next[0]?.exerciseId ?? null);
      setError(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load exercise history."); }
  }, []));
  const exercises = [...new Map(sessions.map((session) => [session.exerciseId, {
    id: session.exerciseId, name: session.exerciseName,
  }])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const exercise = exercises.find((item) => item.id === selected);
  const range = resolveFilter(filter);
  const history = sessions.filter((session) => session.exerciseId === selected && (!range || inRange(session.startedAt, range))).reverse();
  const points = [...history].sort((a, b) => a.startedAt - b.startedAt || a.workoutId.localeCompare(b.workoutId)).map((session) => ({
    time: session.startedAt,
    value: metric === "reps" ? session.maxReps : displayWeight(metric === "weight" ? session.maxWeightKg : session.volumeKg, preferences.weightUnit),
  }));
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Exercise history</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    <ScrollView contentContainerStyle={ui.content}>
      <Action title={exercise?.name ?? "Select exercise"} secondary onPress={() => { setSearch(""); setPicker(true); }} disabled={!exercises.length} />
      <ReportingDateFilter value={filter} onChange={setFilter} />
      {selected && <Action title="PR history" secondary
        onPress={() => router.push({ pathname: "/record-history", params: { exerciseId: selected } })} />}
      {exercise && <View style={ui.card}>
        <Text style={ui.title}>Progression</Text>
        <View style={[ui.row, { flexWrap: "wrap" }]}>
          {([["weight", "Weight"], ["reps", "Reps"], ["volume", "Volume"]] as const).map(([key, label]) =>
            <Action key={key} title={label} secondary={metric !== key} onPress={() => setMetric(key)} />)}
        </View>
        <Text style={ui.subtitle}>{metric === "weight" ? "Maximum weight per session" :
          metric === "reps" ? "Maximum repetitions per session" : "Total volume per session"}</Text>
        <ProgressionChart points={points} unit={metric === "reps" ? "reps" : preferences.weightUnit} />
      </View>}
      <Text style={ui.title}>Sessions</Text>
      {history.length === 0 && <Text style={ui.subtitle}>No completed sessions in this range.</Text>}
      {history.map((session) => <Pressable key={session.workoutId} accessibilityRole="button" style={ui.card}
        onPress={() => router.push({ pathname: "/workout-detail", params: { id: session.workoutId } })}>
        <Text style={ui.title}>{new Date(session.startedAt).toLocaleDateString()}</Text>
        <Text style={ui.text}>Max weight · {formatWeight(session.maxWeightKg, preferences.weightUnit)} {preferences.weightUnit}</Text>
        <Text style={ui.text}>Max reps · {session.maxReps}</Text>
        <Text style={ui.text}>Volume · {formatWeight(session.volumeKg, preferences.weightUnit)} {preferences.weightUnit}</Text>
        <Text style={ui.subtitle}>{session.sets} completed sets · View workout</Text>
      </Pressable>)}
    </ScrollView>
    <Modal visible={picker} animationType={modalAnimation} onRequestClose={() => setPicker(false)}>
      <SafeAreaView style={ui.screen}>
        <View style={ui.header}>
          <Text style={[ui.title, { flex: 1 }]}>Select exercise</Text>
          <Action title="Close" secondary onPress={() => setPicker(false)} />
        </View>
        <View style={{ padding: 16 }}>
          <TextInput accessibilityLabel="Search exercise history" style={ui.input} placeholder="Search exercises"
            placeholderTextColor={colors.muted} value={search} onChangeText={setSearch} />
        </View>
        <FlatList data={exercises.filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()))}
          keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}
          renderItem={({ item }) => <Pressable accessibilityRole="button" style={ui.card}
            onPress={() => { setSelected(item.id); setPicker(false); }}><Text style={ui.text}>{item.name}</Text></Pressable>} />
      </SafeAreaView>
    </Modal>
  </SafeAreaView>;
}
