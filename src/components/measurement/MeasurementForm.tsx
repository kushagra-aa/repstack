import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { getMeasurementLabel, isMeasurementType, MEASUREMENT_UNIT_MAP, type MeasurementType } from "@/constants/measurements";
import { type Measurement } from "@/db/models";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";
import { measurementSchema, type MeasurementFormValues } from "@/schemas/measurement.schema";

import { DateInput } from "../forms/DateInput";
import { MeasurementTypeSelector } from "./MeasurementTypeSelector";

export function MeasurementForm({ onSubmit, onDelete, selected }: {
  onSubmit: (data: MeasurementFormValues) => Promise<void>;
  onDelete?: () => Promise<void>;
  selected?: Measurement | null;
}) {
  const { colors, ui } = useWorkoutUI();
  const [type, setType] = useState<MeasurementType>(selected && isMeasurementType(selected.type) ? selected.type : "weight");
  const [value, setValue] = useState(selected?.value.toString() ?? "");
  const [date, setDate] = useState(selected?.measuredAt ?? new Date());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave() {
    if (saving) return;
    const parsed = measurementSchema.safeParse({ type, value: Number(value.replace(",", ".")), measuredAt: date });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(null);
    setSaving(true);
    try { await onSubmit(parsed.data); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save measurement."); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!onDelete || deleting) return;
    setError(null);
    setDeleting(true);
    try { await onDelete(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete measurement."); }
    finally { setDeleting(false); }
  }

  if (confirmDelete && selected && isMeasurementType(selected.type) && onDelete) return <View style={{ gap: 16 }}>
    <Text style={ui.title}>Delete measurement?</Text>
    <Text style={ui.text}>
      {getMeasurementLabel(selected.type)} · {selected.value} {MEASUREMENT_UNIT_MAP[selected.type]} · {selected.measuredAt.toLocaleDateString()}
    </Text>
    <Text style={ui.subtitle}>This permanently removes this measurement from local history. This cannot be undone.</Text>
    <ErrorMessage message={error} />
    <Action title={deleting ? "Deleting…" : "Confirm deletion"} onPress={handleDelete} disabled={deleting}
      style={{ backgroundColor: "#942D36" }} />
    <Action title="Cancel" secondary disabled={deleting} onPress={() => { setConfirmDelete(false); setError(null); }} />
  </View>;

  return <View style={{ gap: 20 }}>
    <MeasurementTypeSelector value={type} onChange={(next) => { setType(next); setError(null); }} />
    <View style={{ gap: 8 }}>
      <Text style={ui.text}>Value</Text>
      <View style={ui.row}>
        <TextInput accessibilityLabel={`Measurement value in ${MEASUREMENT_UNIT_MAP[type]}`}
          style={[ui.input, { flex: 1, fontSize: 22, fontWeight: "600" }]} value={value}
          onChangeText={(next) => { setValue(next); setError(null); }} keyboardType="decimal-pad"
          placeholder="0" placeholderTextColor={colors.muted} />
        <Text style={ui.text}>{MEASUREMENT_UNIT_MAP[type]}</Text>
      </View>
      <ErrorMessage message={error} />
    </View>
    <DateInput value={date} onChange={setDate} trigger={(open) =>
      <Pressable accessibilityRole="button" accessibilityLabel={`Measured on ${date.toLocaleDateString()}`}
        onPress={open} style={ui.card}>
        <Text style={ui.subtitle}>Measured on</Text>
        <Text style={ui.text}>{date.toLocaleDateString()}</Text>
      </Pressable>} />
    <Action title={saving ? "Saving…" : "Save measurement"} onPress={handleSave} disabled={saving} />
    {onDelete && <Pressable accessibilityRole="button" disabled={saving}
      onPress={() => { setError(null); setConfirmDelete(true); }}
      style={{ minHeight: 48, borderWidth: 1, borderColor: colors.danger, borderRadius: 12,
        alignItems: "center", justifyContent: "center" }}>
      <Text style={[ui.text, { color: colors.danger, fontWeight: "600" }]}>Delete measurement</Text>
    </Pressable>}
  </View>;
}
