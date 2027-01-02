import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useThemedStyles } from "@/theme/ThemeProvider";
import { useModalAnimation } from "@/features/settings/components/MotionPreferencesProvider";

import { ClockPicker } from "./ClockPicker";

export function DateTimeModal({ value, mode, onCancel, onConfirm }: {
  value: Date; mode: "date" | "time"; onCancel: () => void; onConfirm: (date: Date) => void;
}) {
  const s = useThemedStyles(baseS);
  const modalAnimation = useModalAnimation("fade");
  const [draft, setDraft] = useState(new Date(value));
  const [month, setMonth] = useState(new Date(value.getFullYear(), value.getMonth(), 1));
  const offset = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  function shiftMonth(n: number) { setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1)); }
  const button = (label: string, press: () => void) => <Pressable accessibilityRole="button" onPress={press} style={s.button}><Text style={s.text}>{label}</Text></Pressable>;
  return <Modal transparent visible animationType={modalAnimation} onRequestClose={onCancel}>
    <View style={s.backdrop}><View style={s.card} accessibilityViewIsModal>
      <Text style={s.title}>{mode === "date" ? "Select date" : "Select time"}</Text>
      {mode === "date" ? <>
        <View style={s.row}>{button("‹", () => shiftMonth(-1))}
          <Text style={[s.text, { flex: 1, textAlign: "center" }]}>{month.toLocaleDateString([], { month: "long", year: "numeric" })}</Text>
          {button("›", () => shiftMonth(1))}</View>
        <View style={s.grid}>{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <Text key={i} style={s.dayText}>{d}</Text>)}
          {Array.from({ length: offset }, (_, i) => <View key={'blank'+i} style={s.day} />)}
          {Array.from({ length: days }, (_, i) => {
            const selected = draft.getFullYear() === month.getFullYear() && draft.getMonth() === month.getMonth() && draft.getDate() === i + 1;
            return <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected }} style={[s.day, selected && s.selected]}
              onPress={() => { const next = new Date(draft); next.setFullYear(month.getFullYear(), month.getMonth(), i + 1); setDraft(next); }}>
              <Text style={[s.text, selected && { color: "#FFFFFF" }]}>{i + 1}</Text></Pressable>;
          })}
        </View>
      </> : <ClockPicker value={draft} onChange={setDraft} />}
      <View style={[s.row, { justifyContent: "flex-end" }]}>{button("Cancel", onCancel)}
        <Pressable accessibilityRole="button" style={[s.button, s.selected]} onPress={() => onConfirm(draft)}><Text style={[s.text, { color: "#FFFFFF" }]}>Done</Text></Pressable></View>
    </View></View>
  </Modal>;
}
const baseS = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#0009" },
  card: { backgroundColor: "#161616", borderColor: "#303034", borderWidth: 1, borderRadius: 20, padding: 18, gap: 14 },
  title: { color: "#F8F8F8", fontSize: 22, fontWeight: "700" }, text: { color: "#F8F8F8", fontSize: 15 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  button: { minHeight: 48, paddingHorizontal: 12, justifyContent: "center", borderRadius: 10, backgroundColor: "#292929" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  day: { width: "14.2857%", minHeight: 42, alignItems: "center", justifyContent: "center", borderRadius: 8 },
  dayText: { width: "14.2857%", color: "#A9A2AE", textAlign: "center" }, selected: { backgroundColor: "#7E22CE" },
});
