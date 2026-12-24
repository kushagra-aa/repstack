import { useRef, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";

import { colors, ui } from "./WorkoutUI";

type SetRecord = { id: string; weightKg: number | null; reps: number | null; completed: boolean };
type Values = Pick<SetRecord, "weightKg" | "reps" | "completed">;

export function SetRow({ record, index, save, remove }: {
  record: SetRecord; index: number; save: (values: Values) => boolean; remove: () => void;
}) {
  const [weight, setWeight] = useState(record.weightKg?.toString() ?? "");
  const [reps, setReps] = useState(record.reps?.toString() ?? "");
  const draft = useRef({ weight, reps });

  function values(completed: boolean): Values {
    const w = draft.current.weight.replace(",", ".");
    const r = draft.current.reps;
    return { weightKg: w === "" || w === "." ? null : Number(w), reps: r === "" || Number(r) === 0 ? null : Number(r), completed };
  }

  function change(field: "weight" | "reps", value: string) {
    if (field === "weight" ? !/^\d{0,8}([.,]\d{0,3})?$/.test(value) : !/^\d{0,6}$/.test(value)) return;
    draft.current[field] = value;
    if (field === "weight") setWeight(value); else setReps(value);
    save(values(false));
  }

  function toggle() {
    const next = values(!record.completed);
    if (next.completed && (next.weightKg === null || next.reps === null)) {
      Alert.alert("Incomplete set", "Enter weight and repetitions first.");
      return;
    }
    save(next);
  }

  return <View style={[ui.row, { paddingVertical: 4, borderRadius: 10, backgroundColor: record.completed ? "#103126" : "transparent" }]}>
    <Text style={[ui.text, { width: 28, textAlign: "center", fontWeight: "700" }]}>{index + 1}</Text>
    <TextInput accessibilityLabel={`Set ${index + 1} weight in kilograms`} keyboardType="decimal-pad"
      style={[ui.input, { flex: 1, textAlign: "center", paddingHorizontal: 4 }]} value={weight}
      placeholder="kg" placeholderTextColor={colors.muted} onChangeText={(v) => change("weight", v)} />
    <TextInput accessibilityLabel={`Set ${index + 1} repetitions`} keyboardType="number-pad"
      style={[ui.input, { flex: 1, textAlign: "center", paddingHorizontal: 4 }]} value={reps}
      placeholder="Reps" placeholderTextColor={colors.muted} onChangeText={(v) => change("reps", v)} />
    <Pressable accessibilityRole="checkbox" accessibilityLabel={`Complete set ${index + 1}`} accessibilityState={{ checked: record.completed }}
      onPress={toggle} style={{ width: 46, height: 48, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: record.completed ? colors.green : colors.surface, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: record.completed ? "#052E16" : colors.text, fontSize: 22 }}>{record.completed ? "✓" : "○"}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`Remove set ${index + 1}`} onPress={remove}
      style={{ width: 40, height: 48, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: colors.muted, fontSize: 22 }}>−</Text>
    </Pressable>
  </View>;
}
