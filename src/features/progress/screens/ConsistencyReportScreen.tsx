import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";

import { ReportingDateFilter } from "../components/ReportingDateFilter";
import { consistency } from "../services/progress.metrics";
import { consistencyPeriods, resolveFilter, type Period, type ReportingFilter } from "../services/reporting.metrics";
import { getReportingSets } from "../services/reporting.repository";

export function ConsistencyReportScreen() {
  const { colors, ui } = useWorkoutUI();
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [rows, setRows] = useState<ReturnType<typeof getReportingSets>>([]);
  const [period, setPeriod] = useState<Period>("week");
  const [filter, setFilter] = useState<ReportingFilter>({ preset: "all" });
  const [error, setError] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    try { setRows(getReportingSets()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load consistency."); }
  }, []));
  const streaks = consistency(rows, preferences.weeklyTarget, Date.now());
  const periods = consistencyPeriods(rows, period, preferences.weeklyTarget, resolveFilter(filter));
  const max = periods.reduce((highest, item) => Math.max(highest, item.workouts), 1);
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Consistency</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    <ScrollView contentContainerStyle={ui.content}>
      <View style={ui.card}>
        <Text style={ui.title}>Weekly streaks</Text>
        <Text style={ui.subtitle}>All time · Target {preferences.weeklyTarget} workouts per week</Text>
        <Text style={ui.text}>Current · {streaks.current} weeks</Text>
        <Text style={ui.text}>Longest · {streaks.longest} weeks</Text>
      </View>
      <ReportingDateFilter value={filter} onChange={setFilter} />
      <View style={ui.row}>
        <Action title="Weekly" secondary={period !== "week"} onPress={() => setPeriod("week")} />
        <Action title="Monthly" secondary={period !== "month"} onPress={() => setPeriod("month")} />
      </View>
      {!periods.length && <Text style={ui.subtitle}>No workouts in this range.</Text>}
      {periods.map((item) => <View key={item.start} style={ui.card}>
        <Text style={ui.text}>{period === "week" ? `Week of ${new Date(item.start).toLocaleDateString()}` :
          new Date(item.start).toLocaleDateString([], { month: "long", year: "numeric" })}</Text>
        <Text style={ui.subtitle}>{item.workouts} workouts{item.partial ? " · Partial period" : ""}</Text>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" }}>
          <View style={{ height: 8, width: `${item.workouts / max * 100}%`, backgroundColor: colors.accent }} />
        </View>
        {item.targetMet !== null && <Text style={ui.subtitle}>{item.targetMet ? "Weekly target met" : "Weekly target not yet met"}</Text>}
      </View>)}
    </ScrollView>
  </SafeAreaView>;
}
