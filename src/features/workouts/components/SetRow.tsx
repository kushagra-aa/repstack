import { useAppDialog } from "@/components/overlays/AppDialog";
import { useRef, useState } from "react";
import { Check, CheckCircle2, Trash2 } from "lucide-react-native";
import { Pressable, Text, TextInput, View } from "react-native";

import { canonicalWeight, displayWeight, type Preferences } from "@/features/settings/services/preferences";
import { colors, ui } from "./WorkoutUI";

type SetRecord = { id: string; weightKg: number | null; reps: number | null; completed: boolean };
type Values = Pick<SetRecord, "weightKg" | "reps" | "completed">;

export function SetRow({ record, index, label, save, remove, unit = "kg" }: {
  record: SetRecord; index: number; save: (values: Values) => boolean; remove: () => void;
  unit?: Preferences["weightUnit"]; label?: string;
}) {
  const alert = useAppDialog();
  const [weight, setWeight] = useState(record.weightKg === null ? "" : Number(displayWeight(record.weightKg, unit).toFixed(3)).toString());
  const [reps, setReps] = useState(record.reps?.toString() ?? "");
  const draft = useRef({ weight, reps });
  const canonical = useRef(record.weightKg);
  const repsInput = useRef<React.ElementRef<typeof TextInput>>(null);

  function values(completed: boolean): Values {
    const r = draft.current.reps;
    return { weightKg: canonical.current, reps: r === "" || Number(r) === 0 ? null : Number(r), completed };
  }

  function change(field: "weight" | "reps", value: string) {
    if (field === "weight" ? !/^\d{0,8}([.,]\d{0,3})?$/.test(value) : !/^\d{0,6}$/.test(value)) return;
    draft.current[field] = value;
    if (field === "weight") {
      const normalized = value.replace(",", ".");
      canonical.current = normalized === "" || normalized === "." ? null : canonicalWeight(Number(normalized), unit);
    }
    if (field === "weight") setWeight(value); else setReps(value);
    save(values(false));
  }

  function toggle() {
    const next = values(!record.completed);
    if (next.completed && (next.weightKg === null || next.reps === null)) {
      alert("Incomplete set", "Enter weight and repetitions first.");
      return;
    }
    save(next);
  }

  return <View style={{ borderWidth: 1, borderColor: record.completed ? "#216347" : colors.border,
    borderRadius: 12, padding: 12, gap: 10, backgroundColor: record.completed ? "#103126" : "#121212" }}>
    <View style={ui.row}>
      <Text style={[ui.text, { fontWeight: "700", minWidth: 48 }]}>{label ?? `Set ${index + 1}`}</Text>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={ui.subtitle}>Weight ({unit})</Text>
        <TextInput accessibilityLabel={`Set ${index + 1} weight in ${unit}`} keyboardType="decimal-pad"
          returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => repsInput.current?.focus()}
          style={[ui.input, { textAlign: "center" }]} value={weight}
          placeholder="0" placeholderTextColor={colors.muted} onChangeText={(v) => change("weight", v)} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={ui.subtitle}>Reps</Text>
        <TextInput ref={repsInput} returnKeyType="done" submitBehavior="blurAndSubmit" accessibilityLabel={`Set ${index + 1} repetitions`} keyboardType="number-pad"
          style={[ui.input, { textAlign: "center" }]} value={reps}
          placeholder="0" placeholderTextColor={colors.muted} onChangeText={(v) => change("reps", v)} />
      </View>
    </View>
    <View style={ui.row}>
      <Pressable accessibilityRole="checkbox" accessibilityLabel={`Complete set ${index + 1}`} accessibilityState={{ checked: record.completed }}
        onPress={toggle} style={[ui.row, { flex: 1, minHeight: 46, justifyContent: "center", borderRadius: 10,
          backgroundColor: record.completed ? "#145638" : "#29232F", borderWidth: 1,
          borderColor: record.completed ? colors.green : "#59377A" }]}>
        {record.completed ? <CheckCircle2 size={20} color={colors.green} /> : <Check size={20} color={colors.accent} />}
        <Text style={[ui.text, { fontWeight: "700", color: record.completed ? colors.green : colors.text }]}>
          {record.completed ? "Completed" : "Complete set"}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Remove set ${index + 1}`} onPress={remove}
        style={{ width: 46, height: 46, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" }}>
        <Trash2 size={19} color={colors.muted} />
      </Pressable>
    </View>
  </View>;
}
