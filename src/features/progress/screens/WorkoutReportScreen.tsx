import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";
import { formatDuration } from "@/features/workouts/services/workout.metrics";

import { ReportingDateFilter } from "../components/ReportingDateFilter";
import { calendarMonth, localDateKey, shiftMonth } from "../services/calendar.metrics";
import { inRange, resolveFilter, workoutReports, type ReportingFilter } from "../services/reporting.metrics";
import { getReportingSets } from "../services/reporting.repository";

export function WorkoutReportScreen() {
  const { colors, ui, color } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [reports, setReports] = useState<ReturnType<typeof workoutReports>>([]);
  const [view, setView] = useState<"list" | "calendar">("list");
  const [filter, setFilter] = useState<ReportingFilter>({ preset: "all" });
  const [month, setMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => localDateKey(Date.now()));
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setReports(workoutReports(getReportingSets())); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load workout report."); }
  }, []));
  const range = resolveFilter(filter);
  const list = reports.filter((report) => view === "list" ? !range || inRange(report.startedAt, range) :
    localDateKey(report.startedAt) === selectedDay).reverse();
  const calendar = calendarMonth(month);
  const counts = new Map<string, number>();
  for (const report of reports) {
    const key = localDateKey(report.startedAt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  function changeMonth(amount: number) {
    const next = shiftMonth(month, amount);
    setMonth(next); setSelectedDay(localDateKey(next.getTime()));
  }
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Workout report</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    <ScrollView contentContainerStyle={ui.content}>
      <View style={ui.row}>
        <Action title="List" secondary={view !== "list"} onPress={() => setView("list")} />
        <Action title="Calendar" secondary={view !== "calendar"} onPress={() => setView("calendar")} />
      </View>
      {view === "list" ? <ReportingDateFilter value={filter} onChange={setFilter} /> : <View style={ui.card}>
        <View style={ui.row}>
          <Action title="‹" secondary onPress={() => changeMonth(-1)} />
          <Text style={[ui.text, { flex: 1, textAlign: "center" }]}>{month.toLocaleDateString([], { month: "long", year: "numeric" })}</Text>
          <Action title="›" secondary onPress={() => changeMonth(1)} />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <Text key={index}
            style={[ui.subtitle, { width: "14.2857%", textAlign: "center" }]}>{day}</Text>)}
          {Array.from({ length: calendar.offset }, (_, index) => <View key={`blank-${index}`} style={{ width: "14.2857%" }} />)}
          {calendar.days.map((time) => {
            const key = localDateKey(time);
            return <Pressable key={key} accessibilityRole="button" accessibilityLabel={`${new Date(time).toLocaleDateString()}, ${counts.get(key) ?? 0} workouts`}
              accessibilityState={{ selected: key === selectedDay }} onPress={() => setSelectedDay(key)}
              style={{ width: "14.2857%", minHeight: 48, alignItems: "center", justifyContent: "center",
                borderRadius: 8, backgroundColor: key === selectedDay ? color("#351650") : "transparent" }}>
              <Text style={ui.text}>{new Date(time).getDate()}</Text>
              {!!counts.get(key) && <Text style={{ color: colors.accent }}>●</Text>}
            </Pressable>;
          })}
        </View>
      </View>}
      {view === "calendar" && <Text style={ui.title}>Selected day</Text>}
      {!list.length && <Text style={ui.subtitle}>No completed workouts in this selection.</Text>}
      {list.map((report) => <Pressable key={report.id} accessibilityRole="button" style={ui.card}
        onPress={() => router.push({ pathname: "/workout-detail", params: { id: report.id } })}>
        <Text style={ui.title}>{report.name}</Text>
        <Text style={ui.subtitle}>{new Date(report.startedAt).toLocaleDateString()}</Text>
        <Text style={ui.text}>{formatDuration(report.durationSeconds)} · {report.sets} {report.sets === 1 ? "set" : "sets"} · {report.reps} {report.reps === 1 ? "rep" : "reps"}</Text>
        <Text style={ui.subtitle}>Volume · {formatWeight(report.volumeKg, preferences.weightUnit)} {preferences.weightUnit}</Text>
      </Pressable>)}
    </ScrollView>
  </SafeAreaView>;
}
