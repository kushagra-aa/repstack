import { useCallback, useState } from "react";
import { ChevronRight, Dumbbell, Play, Trophy } from "lucide-react-native";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI, Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";
import { useReducedMotion } from "@/features/settings/components/MotionPreferencesProvider";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";
import { getProgress } from "@/features/progress/services/progress.repository";
import { listWorkoutHistory } from "@/features/workouts/repositories/history.repository";
import { getActiveWorkout, startWorkout } from "@/features/workouts/repositories/workout.repository";
import { formatDuration } from "@/features/workouts/services/workout.metrics";
import { formatDate } from "@/utils/dates";

export default function HomeScreen() {
  const { ui, colors } = useWorkoutUI();
  const reducedMotion = useReducedMotion();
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

  const fraction = progress ? Math.min(1, progress.weeklyCount / preferences.weeklyTarget) : 0;
  return <SafeAreaView style={ui.screen} edges={["top", "left", "right"]}>
    <ScrollView contentContainerStyle={[ui.content, { paddingHorizontal: 20 }]}>
      <View style={{ gap: 4 }}>
        <Text style={[ui.subtitle, { color: colors.accent, fontWeight: "700", letterSpacing: 2 }]}>TRAINING OVERVIEW</Text>
        <Text accessibilityRole="header" style={[ui.title, { fontSize: 34 }]}>RepStack</Text>
      </View>
      <ErrorMessage message={error ?? settingsError} />
      <View style={[ui.card, { padding: 20, gap: 16 }]}>
        <View style={ui.row}>
          <Dumbbell color={colors.accent} size={22} />
          <Text accessibilityRole="header" style={[ui.title, { flex: 1, fontSize: 22 }]}>
            {active ? "Workout in progress" : "Workout"}
          </Text>
        </View>
        <Text style={ui.subtitle}>{active ? active.name : "Start a session and log your sets."}</Text>
        <Action title={active ? "Resume workout" : "Start workout"} onPress={openWorkout} icon={<Play size={18} />} />
      </View>
      {progress && <View style={[ui.card, { gap: 12 }]}>
        <Text accessibilityRole="header" style={ui.title}>Weekly consistency</Text>
        <View style={ui.row}>
          <Text style={[ui.title, { flex: 1, color: colors.accent }]}>{progress.weeklyCount} / {preferences.weeklyTarget}</Text>
          <Text style={ui.subtitle}>workouts</Text>
        </View>
        <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: preferences.weeklyTarget, now: Math.min(progress.weeklyCount, preferences.weeklyTarget) }}
          style={{ height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: "hidden" }}>
          <View style={{ height: 6, width: `${fraction * 100}%`, backgroundColor: colors.accent, borderRadius: 3 }} />
        </View>
        <Text style={ui.subtitle}>Current streak · {progress.current} weeks</Text>
      </View>}
      {progress?.latest && <View style={[ui.card, ui.row]}>
        <Trophy size={22} color={colors.accent} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={ui.subtitle}>Latest personal record</Text>
          <Text style={[ui.text, { fontWeight: "700" }]}>{progress.latest.exerciseName}</Text>
          <Text style={ui.subtitle}>{formatWeight(progress.latest.weightKg, preferences.weightUnit)} {preferences.weightUnit} × {progress.latest.reps}</Text>
        </View>
      </View>}
      <View style={ui.row}>
        <Text accessibilityRole="header" style={[ui.title, { flex: 1, fontSize: 22 }]}>Recent workouts</Text>
        <Pressable accessibilityRole="button" android_ripple={reducedMotion ? undefined : { color: colors.border }} onPress={() => router.push("/workouts")} style={{ minHeight: 48, justifyContent: "center" }}>
          <Text style={[ui.text, { color: colors.accent, fontWeight: "700" }]}>View all</Text>
        </Pressable>
      </View>
      {recent.length === 0 && <View style={ui.card}><Text style={ui.subtitle}>Completed workouts will appear here.</Text></View>}
      {recent.map(({ workout, setCount, reps, volume }) => <Pressable key={workout.id} style={[ui.card, ui.row]}
        accessibilityRole="button" android_ripple={reducedMotion ? undefined : { color: colors.border }} onPress={() => router.push({ pathname: "/workout-detail", params: { id: workout.id } })}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[ui.text, { fontWeight: "700" }]}>{workout.name}</Text>
          <Text style={ui.subtitle}>{formatDate(new Date(workout.startedAt))} · {formatDuration(Math.max(0, Math.floor(((workout.endedAt ?? workout.startedAt) - workout.startedAt) / 1000)))} · {setCount} sets</Text>
          <Text style={ui.subtitle}>{reps} reps · {formatWeight(volume, preferences.weightUnit)} {preferences.weightUnit}</Text>
        </View>
        <ChevronRight size={20} color={colors.muted} />
      </Pressable>)}
    </ScrollView>
  </SafeAreaView>;
}
