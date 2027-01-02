import { useState } from "react";
import { Text, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { DateInput } from "@/components/forms/DateInput";
import { Action } from "@/features/workouts/components/WorkoutUI";

import { localDayRange, type DatePreset, type ReportingFilter } from "../services/reporting.metrics";

const presets: { value: DatePreset; label: string }[] = [
  { value: "all", label: "All time" }, { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" }, { value: "90d", label: "90 days" }, { value: "year", label: "This year" },
];

export function ReportingDateFilter({ value, onChange }: {
  value: ReportingFilter; onChange: (filter: ReportingFilter) => void;
}) {
  const { ui } = useWorkoutUI();
  const [editing, setEditing] = useState(false);
  const [first, setFirst] = useState(new Date());
  const [last, setLast] = useState(new Date());
  const [error, setError] = useState<string | null>(null);
  function openCustom() {
    const defaultStart = new Date();
    defaultStart.setDate(defaultStart.getDate() - 29);
    setFirst(value.preset === "custom" ? new Date(value.first) : defaultStart);
    setLast(value.preset === "custom" ? new Date(value.last) : new Date());
    setError(null); setEditing(true);
  }
  function apply() {
    try {
      localDayRange(first, last);
      onChange({ preset: "custom", first: first.getTime(), last: last.getTime() });
      setEditing(false); setError(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Invalid date range."); }
  }
  return <View style={ui.card}>
    <Text style={ui.text}>Date range</Text>
    <View style={[ui.row, { flexWrap: "wrap" }]}>
      {presets.map(({ value: preset, label }) => <Action key={preset} title={label}
        secondary={value.preset !== preset} onPress={() => { onChange({ preset }); setEditing(false); }} />)}
      <Action title="Custom" secondary={value.preset !== "custom"} onPress={openCustom} />
    </View>
    {value.preset === "custom" && !editing && <Text style={ui.subtitle}>
      {new Date(value.first).toLocaleDateString()} – {new Date(value.last).toLocaleDateString()}
    </Text>}
    {editing && <>
      {([["Start date", first, setFirst], ["End date", last, setLast]] as const).map(([label, date, setDate]) =>
        <View key={label} style={ui.row}>
          <Text style={ui.text}>{label}</Text>
          <DateInput value={date} onChange={setDate} trigger={(open) =>
            <Action secondary title={date.toLocaleDateString()} onPress={open} />} />
        </View>)}
      {error && <Text accessibilityRole="alert" style={ui.subtitle}>{error}</Text>}
      <View style={ui.row}>
        <Action title="Cancel" secondary onPress={() => setEditing(false)} />
        <Action title="Apply range" onPress={apply} />
      </View>
    </>}
  </View>;
}
