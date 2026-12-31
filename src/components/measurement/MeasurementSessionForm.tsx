import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { getMeasurementLabel, MEASUREMENT_GROUPS, MEASUREMENT_UNIT_MAP, type MeasurementType } from "@/constants/measurements";
import { Action, colors, ErrorMessage, ui } from "@/features/workouts/components/WorkoutUI";
import { type getMeasurementSession, type MeasurementSessionInput } from "@/services/measurement-sessions.service";

import { DateInput } from "../forms/DateInput";

type Session = ReturnType<typeof getMeasurementSession>;

export function MeasurementSessionForm({ session, onSave, onDelete }: {
  session: Session | null;
  onSave: (data: MeasurementSessionInput) => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const [date, setDate] = useState(session?.measuredAt ?? new Date());
  const [notes, setNotes] = useState(session?.notes ?? "");
  const [values, setValues] = useState<Partial<Record<MeasurementType, string>>>(() =>
    Object.fromEntries(session?.entries.map((entry) => [entry.type, String(entry.value)]) ?? []));
  const [active, setActive] = useState<MeasurementType[]>(() => session?.entries.map((entry) => entry.type) ?? ["weight"]);
  const [expanded, setExpanded] = useState<string[]>(() => MEASUREMENT_GROUPS
    .filter((group) => group.types.some((type) => (session?.entries.map((entry) => entry.type) ?? ["weight"]).includes(type)))
    .map((group) => group.label));
  const [confirm, setConfirm] = useState<"delete" | "remove" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const removed = session?.entries.filter((entry) => !active.includes(entry.type)) ?? [];

  function toggle(type: MeasurementType) {
    setActive((previous) => previous.includes(type) ? previous.filter((item) => item !== type) : [...previous, type]);
    setError(null);
  }

  async function save(confirmed = false) {
    if (busy) return;
    if (!active.length) { setError("Select at least one measurement."); return; }
    if (removed.length && !confirmed) { setConfirm("remove"); setError(null); return; }
    setBusy(true); setError(null);
    try {
      await onSave({ measuredAt: date, notes: notes.trim() || null,
        entries: active.map((type) => ({ type, value: Number((values[type] ?? "").replace(",", ".")) })) });
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save session."); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!onDelete || busy) return;
    setBusy(true); setError(null);
    try { await onDelete(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete session."); }
    finally { setBusy(false); }
  }

  if (confirm) return <View style={{ gap: 16 }}>
    <Text style={ui.title}>{confirm === "delete" ? "Delete session?" : "Remove measurements?"}</Text>
    <Text style={ui.text}>{confirm === "delete" ? session?.measuredAt.toLocaleDateString() :
      removed.map((entry) => getMeasurementLabel(entry.type)).join(", ")}</Text>
    <Text style={ui.subtitle}>{confirm === "delete"
      ? "This permanently deletes the session, its measurements and notes."
      : "Saving will permanently remove these measurements from the session."}</Text>
    <ErrorMessage message={error} />
    <Action title={confirm === "delete" ? "Confirm deletion" : "Confirm and save"} disabled={busy}
      style={confirm === "delete" ? { backgroundColor: "#942D36" } : undefined}
      onPress={() => { if (confirm === "delete") void remove(); else void save(true); }} />
    <Action title="Cancel" secondary disabled={busy} onPress={() => { setConfirm(null); setError(null); }} />
  </View>;

  return <View style={{ gap: 16 }}>
    <DateInput value={date} onChange={setDate} trigger={(open) =>
      <Pressable accessibilityRole="button" onPress={open} style={ui.card}>
        <Text style={ui.subtitle}>Session date</Text><Text style={ui.text}>{date.toLocaleDateString()}</Text>
      </Pressable>} />
    <Text style={ui.title}>Measurements</Text>
    {MEASUREMENT_GROUPS.map((group) => <View key={group.label} style={{ gap: 8 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: expanded.includes(group.label) }}
        onPress={() => setExpanded((previous) => previous.includes(group.label)
          ? previous.filter((label) => label !== group.label) : [...previous, group.label])}
        style={[ui.row, { minHeight: 48 }]}>
        <Text style={[ui.text, { flex: 1, fontWeight: "700" }]}>{group.label}</Text>
        <Text style={ui.subtitle}>{expanded.includes(group.label) ? "Collapse" : "Expand"}</Text>
      </Pressable>
      {expanded.includes(group.label) && group.types.map((type) => {
      const checked = active.includes(type);
      return <View key={type} style={ui.card}>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={() => toggle(type)}
          style={[ui.row, { minHeight: 40 }]}>
          <Text style={ui.text}>{checked ? "☑" : "☐"}</Text>
          <Text style={[ui.text, { flex: 1 }]}>{getMeasurementLabel(type)}</Text>
          <Text style={ui.subtitle}>{MEASUREMENT_UNIT_MAP[type]}</Text>
        </Pressable>
        {checked && <TextInput style={ui.input} accessibilityLabel={`${getMeasurementLabel(type)} value`}
          keyboardType="decimal-pad" placeholder="Value" placeholderTextColor={colors.muted}
          value={values[type] ?? ""} onChangeText={(value) => {
            setValues((previous) => ({ ...previous, [type]: value })); setError(null);
          }} />}
      </View>;
      })}
    </View>)}
    <Text style={ui.text}>Notes (optional)</Text>
    <TextInput accessibilityLabel="Session notes" multiline maxLength={1000} value={notes} onChangeText={setNotes}
      placeholder="Add a note" placeholderTextColor={colors.muted}
      style={[ui.input, { minHeight: 88, textAlignVertical: "top", paddingVertical: 12 }]} />
    <ErrorMessage message={error} />
    <Action title={busy ? "Saving…" : "Save session"} disabled={busy} onPress={() => { void save(); }} />
    {onDelete && <Action title="Delete session" secondary disabled={busy} onPress={() => { setError(null); setConfirm("delete"); }}
      style={{ borderColor: colors.danger }} />}
  </View>;
}
