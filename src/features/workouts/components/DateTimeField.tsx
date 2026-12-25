import { useState } from "react";
import { Platform, Text, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

import { Action, ui } from "./WorkoutUI";

export function DateTimeField({ label, value, onChange }: {
  label: string; value: number; onChange: (value: number) => void;
}) {
  const [mode, setMode] = useState<"date" | "time" | null>(null);
  return <View style={ui.card}>
    <Text style={ui.text}>{label}</Text>
    <View style={ui.row}>
      <Action title={new Date(value).toLocaleDateString()} secondary onPress={() => setMode("date")} />
      <Action title={new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} secondary onPress={() => setMode("time")} />
    </View>
    {mode && <>
      <DateTimePicker value={new Date(value)} mode={mode} display="default" onChange={(event, date) => {
        if (Platform.OS === "android") setMode(null);
        if (event.type === "dismissed" || !date) return;
        const next = new Date(value);
        if (mode === "date") next.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
        else next.setHours(date.getHours(), date.getMinutes(), 0, 0);
        onChange(next.getTime());
      }} />
      {Platform.OS === "ios" && <Action title="Done" onPress={() => setMode(null)} />}
    </>}
  </View>;
}
