import { useRef, useState } from "react";
import { Check, CheckCircle2, Trash2 } from "lucide-react-native";
import { Pressable, Text, TextInput, View } from "react-native";

import { useAppDialog } from "@/components/overlays/AppDialog";
import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { canonicalWeight, displayWeight, type Preferences } from "@/features/settings/services/preferences";

import { NumericKeypad } from "./NumericKeypad";
import { validNumericDraft, type NumericField } from "../services/numeric-keypad";

type SetRecord = { id: string; weightKg: number | null; reps: number | null; completed: boolean };
type Values = Pick<SetRecord, "weightKg" | "reps" | "completed">;

export function SetRow({ record, index, label, save, remove, unit = "kg", inputMethod = "system", handedness }: {
  record: SetRecord; index: number; save: (values: Values) => boolean; remove: () => void;
  unit?: Preferences["weightUnit"]; label?: string; inputMethod?: Preferences["numericInput"]; handedness?: Preferences["handedness"];
}) {
  const { colors, ui, color } = useWorkoutUI();
  const alert = useAppDialog();
  const [activeField, setActiveField] = useState<NumericField | null>(null);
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
    if (!validNumericDraft(field, value)) return;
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

  return <View style={{ borderWidth: 1, borderColor: record.completed ? color("#216347") : colors.border,
    borderRadius: 12, padding: 12, gap: 10, backgroundColor: record.completed ? color("#103126") : color("#121212") }}>
    <View style={ui.row}>
      <Text style={[ui.text, { fontWeight: "700", minWidth: 48 }]}>{label ?? `Set ${index + 1}`}</Text>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={ui.subtitle}>Weight ({unit})</Text>
        {inputMethod === "custom" ? <Pressable accessibilityRole="button" accessibilityLabel={`Set ${index + 1} weight in ${unit}, ${weight || "empty"}`}
          onPress={() => setActiveField("weight")} style={[ui.input, { alignItems: "center", justifyContent: "center" }]}>
          <Text style={ui.text}>{weight || "—"}</Text>
        </Pressable> : <TextInput accessibilityLabel={`Set ${index + 1} weight in ${unit}`} keyboardType="decimal-pad"
          returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => repsInput.current?.focus()}
          style={[ui.input, { textAlign: "center" }]} value={weight}
          placeholder="0" placeholderTextColor={colors.muted} onChangeText={(v) => change("weight", v)} />}
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={ui.subtitle}>Reps</Text>
        {inputMethod === "custom" ? <Pressable accessibilityRole="button" accessibilityLabel={`Set ${index + 1} repetitions, ${reps || "empty"}`}
          onPress={() => setActiveField("reps")} style={[ui.input, { alignItems: "center", justifyContent: "center" }]}>
          <Text style={ui.text}>{reps || "—"}</Text>
        </Pressable> : <TextInput ref={repsInput} returnKeyType="done" submitBehavior="blurAndSubmit" accessibilityLabel={`Set ${index + 1} repetitions`} keyboardType="number-pad"
          style={[ui.input, { textAlign: "center" }]} value={reps}
          placeholder="0" placeholderTextColor={colors.muted} onChangeText={(v) => change("reps", v)} />}
      </View>
    </View>
    {activeField && <NumericKeypad key={activeField} field={activeField} initial={activeField === "weight" ? weight : reps}
      unit={unit} handedness={handedness} onClose={() => setActiveField(null)} onChange={(value) => change(activeField, value)} />}
    <View style={[ui.row, handedness === "right" && { flexDirection: "row-reverse" }]}>
      <Pressable accessibilityRole="checkbox" accessibilityLabel={`Complete set ${index + 1}`} accessibilityState={{ checked: record.completed }}
        onPress={toggle} style={[ui.row, handedness === "right" && { flexDirection: "row-reverse" }, { flex: 1, minHeight: 46, justifyContent: handedness ? "flex-start" : "center", paddingHorizontal: handedness ? 12 : 0, borderRadius: 10,
          backgroundColor: record.completed ? color("#145638") : color("#29232F"), borderWidth: 1,
          borderColor: record.completed ? colors.green : color("#59377A") }]}>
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
