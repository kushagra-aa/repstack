import { useState } from "react";
import { Text, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { DateTimeModal } from "@/components/overlays/DateTimeModal";

import { Action } from "./WorkoutUI";

export function DateTimeField({ label, value, onChange }: {
  label: string; value: number; onChange: (value: number) => void;
}) {
  const { ui } = useWorkoutUI();
  const [mode, setMode] = useState<"date" | "time" | null>(null);
  return <View style={ui.card}>
    <Text style={ui.text}>{label}</Text>
    <View style={ui.row}>
      <Action title={new Date(value).toLocaleDateString()} secondary onPress={() => setMode("date")} />
      <Action title={new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} secondary onPress={() => setMode("time")} />
    </View>
    {mode && <DateTimeModal value={new Date(value)} mode={mode} onCancel={() => setMode(null)}
      onConfirm={(date) => { setMode(null); onChange(date.getTime()); }} />}
  </View>;
}
