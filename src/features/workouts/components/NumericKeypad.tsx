import { Delete } from "lucide-react-native";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useThemedStyles } from "@/theme/ThemeProvider";
import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

import { applyNumericKey, stepNumericWeight, type NumericField } from "../services/numeric-keypad";
import { Action, colors } from "./WorkoutUI";

export function NumericKeypad({ field, initial, unit, handedness, onClose, onChange }: {
  field: NumericField; initial: string; unit: "kg" | "lb"; handedness?: "left" | "right"; onClose: () => void; onChange: (value: string) => void;
}) {
  const { colors, ui, color } = useWorkoutUI();
  const styles = useThemedStyles(baseStyles);
  const [value, setValue] = useState(initial);
  const [replace, setReplace] = useState(true);
  function pressKey(key: string) {
    const next = applyNumericKey(field, value, key, replace);
    if (next !== value) { setValue(next); onChange(next); }
    setReplace(false);
  }
  function step(amount: number) {
    const next = stepNumericWeight(value, amount);
    if (next !== value) { setValue(next); onChange(next); }
    setReplace(false);
  }
  return <Modal transparent visible animationType="none" onRequestClose={onClose}>
    <View style={styles.overlay}>
      <Pressable accessibilityLabel="Close numeric input" onPress={onClose} style={StyleSheet.absoluteFill} />
      <SafeAreaView edges={["bottom"]} style={styles.sheet}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <View style={[styles.header, handedness === "left" && { flexDirection: "row-reverse" }]}>
            <View style={{ flex: 1 }}>
              <Text style={ui.subtitle}>{field === "weight" ? `Weight (${unit})` : "Repetitions"}</Text>
              <Text accessibilityLiveRegion="polite" style={styles.value}>{value || "—"}</Text>
            </View>
            <Action title="Done" onPress={onClose} />
          </View>
          {field === "weight" && <View style={styles.header}>
            {[2.5, 5].map((amount) => <Action key={amount} title={`+${amount} ${unit}`} secondary onPress={() => step(amount)} />)}
          </View>}
          <View style={styles.grid}>
            {[
              ["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], [".", "0", "backspace"],
            ].map((row, index) => <View key={index} style={styles.keyRow}>
              {row.map((key) => {
                const disabled = key === "." && field === "reps";
                return <Pressable key={key} accessibilityRole="button" accessibilityLabel={key === "backspace" ? "Backspace" : key}
                  accessibilityState={{ disabled }} disabled={disabled} onPress={() => pressKey(key)}
                  android_ripple={{ color: color("#39333F") }} style={[styles.key, disabled && { opacity: 0.3 }]}>
                  {key === "backspace" ? <Delete color={colors.text} size={24} /> : <Text style={styles.keyText}>{key}</Text>}
                </Pressable>;
              })}
            </View>)}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  </Modal>;
}

const baseStyles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "#0009" },
  sheet: { backgroundColor: "#121214", borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: "90%" },
  content: { padding: 16, gap: 12 },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  value: { color: colors.text, fontSize: 24, fontWeight: "700", fontVariant: ["tabular-nums"] },
  grid: { gap: 8 },
  keyRow: { flexDirection: "row", gap: 8 },
  key: { flex: 1, minHeight: 52, borderRadius: 12, backgroundColor: "#222226", alignItems: "center", justifyContent: "center" },
  keyText: { color: colors.text, fontSize: 24, fontWeight: "700" },
});
