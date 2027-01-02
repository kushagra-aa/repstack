import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { getMeasurementLabel, isMeasurementType, MEASUREMENT_GROUPS, MEASUREMENT_UNIT_MAP, measurementKey } from "@/constants/measurements";
import { type CustomMeasurementType } from "@/db/models";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";
import { type getMeasurementSession, type MeasurementSessionInput } from "@/services/measurement-sessions.service";
import { getPreviousMeasurements } from "@/services/measurements.service";

import { DateInput } from "../forms/DateInput";

type Session = ReturnType<typeof getMeasurementSession>;
export function MeasurementSessionForm({ session, customTypes, onSave, onDelete }: {
  session: Session | null; customTypes: CustomMeasurementType[];
  onSave: (data: MeasurementSessionInput) => Promise<void>; onDelete?: () => Promise<void>;
}) {
  const { colors, ui } = useWorkoutUI();
  const [date, setDate] = useState(session?.measuredAt ?? new Date());
  const [notes, setNotes] = useState(session?.notes ?? "");
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(session?.entries.map((entry) => [measurementKey(entry), String(entry.value)]) ?? []));
  const [active, setActive] = useState<string[]>(() => session?.entries.map(measurementKey) ?? ["weight"]);
  const [expanded, setExpanded] = useState<string[]>(() => [
    ...MEASUREMENT_GROUPS.filter((group) => group.types.some((type) => (session?.entries.map(measurementKey) ?? ["weight"]).includes(type)))
      .map((group) => group.label),
    ...(session?.entries.some((entry) => entry.type === "custom") ? ["Custom"] : []),
  ]);
  const [confirm, setConfirm] = useState<"delete" | "remove" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceRetry, setReferenceRetry] = useState(0);
  const [references, setReferences] = useState<{
    date: number; values: ReturnType<typeof getPreviousMeasurements>; error: string | null;
  } | null>(null);
  const dateTime = date.getTime();
  const sessionId = session?.id;
  useEffect(() => {
    try {
      setReferences({ date: dateTime, values: getPreviousMeasurements(new Date(dateTime), sessionId), error: null });
    } catch (cause) {
      setReferences({ date: dateTime, values: new Map(),
        error: cause instanceof Error ? cause.message : "Could not load previous measurements." });
    }
  }, [dateTime, sessionId, referenceRetry]);
  const currentReferences = references?.date === dateTime ? references : null;
  const customMap = new Map(customTypes.map((item) => [item.id, item]));
  const removed = session?.entries.filter((entry) => !active.includes(measurementKey(entry))) ?? [];
  const groups = [...MEASUREMENT_GROUPS.map((group) => ({ label: group.label, keys: [...group.types] as string[] })),
    { label: "Custom", keys: customTypes.filter((item) => !item.archived ||
      session?.entries.some((entry) => entry.customTypeId === item.id))
      .map((item) => `custom:${item.id}`) }].filter((group) => group.keys.length);

  function label(key: string) {
    return isMeasurementType(key) ? getMeasurementLabel(key) : customMap.get(key.slice(7))?.name ?? "Unknown type";
  }
  function unit(key: string) {
    return isMeasurementType(key) ? MEASUREMENT_UNIT_MAP[key] : customMap.get(key.slice(7))?.unit ?? "";
  }
  function toggle(key: string) {
    setActive((previous) => previous.includes(key) ? previous.filter((item) => item !== key) : [...previous, key]);
    setError(null);
  }
  async function save(confirmed = false) {
    if (busy) return;
    if (!active.length) { setError("Select at least one measurement."); return; }
    if (removed.length && !confirmed) { setConfirm("remove"); setError(null); return; }
    setBusy(true); setError(null);
    try {
      const entries = active.map((key): MeasurementSessionInput["entries"][number] => {
        const value = Number((values[key] ?? "").replace(",", "."));
        if (isMeasurementType(key)) return { type: key, value };
        return { type: "custom", customTypeId: key.slice(7), value };
      });
      await onSave({ measuredAt: date, notes: notes.trim() || null, entries });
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
      removed.map((entry) => label(measurementKey(entry))).join(", ")}</Text>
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
    {groups.map((group) => <View key={group.label} style={{ gap: 8 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: expanded.includes(group.label) }}
        onPress={() => setExpanded((previous) => previous.includes(group.label)
          ? previous.filter((item) => item !== group.label) : [...previous, group.label])}
        style={[ui.row, { minHeight: 48 }]}>
        <Text style={[ui.text, { flex: 1, fontWeight: "700" }]}>{group.label}</Text>
        <Text style={ui.subtitle}>{expanded.includes(group.label) ? "Collapse" : "Expand"}</Text>
      </Pressable>
      {expanded.includes(group.label) && group.keys.map((key) => {
        const checked = active.includes(key);
        return <View key={key} style={ui.card}>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={() => toggle(key)}
            style={[ui.row, { minHeight: 40 }]}>
            <Text style={ui.text}>{checked ? "☑" : "☐"}</Text>
            <Text style={[ui.text, { flex: 1 }]}>{label(key)}</Text>
            <Text style={ui.subtitle}>{unit(key)}</Text>
          </Pressable>
          {checked && <TextInput style={ui.input} accessibilityLabel={`${label(key)} value`}
            keyboardType="decimal-pad" placeholder="Value" placeholderTextColor={colors.muted}
            value={values[key] ?? ""} onChangeText={(value) => {
              setValues((previous) => ({ ...previous, [key]: value })); setError(null);
            }} />}
          {checked && currentReferences && (currentReferences.error ? <View style={{ gap: 4 }}>
            <Text style={ui.subtitle}>Could not load previous measurements.</Text>
            <Pressable accessibilityRole="button" onPress={() => setReferenceRetry((value) => value + 1)}>
              <Text style={[ui.subtitle, { color: colors.text }]}>Retry</Text>
            </Pressable>
          </View> : <Text style={ui.subtitle}>{(() => {
            const previous = currentReferences.values.get(key);
            return previous ? `Previous · ${previous.value} ${unit(key)} · ${previous.measuredAt.toLocaleDateString()}`
              : "No previous measurement";
          })()}</Text>)}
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
