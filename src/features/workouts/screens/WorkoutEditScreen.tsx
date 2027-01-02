import { useRef, useState } from "react";
import { FlatList, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter, usePreventRemove } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { useAppDialog } from "@/components/overlays/AppDialog";
import { useModalAnimation } from "@/features/settings/components/MotionPreferencesProvider";
import { usePreferences } from "@/features/settings/hooks/usePreferences";

import { DateTimeField } from "../components/DateTimeField";
import { SetRow } from "../components/SetRow";
import { SupersetAction } from "../components/SupersetAction";
import { Action, ErrorMessage } from "../components/WorkoutUI";
import { getWorkoutDetail, type HistoryDraft } from "../repositories/history.repository";
import { getCatalogue } from "../repositories/workout.repository";
import { saveHistory } from "../services/workout.service";
import { groupDropSets, moveDrop, moveItem, moveSetGroup } from "../services/drop-sets";

export function WorkoutEditScreen() {
  const { colors, ui } = useWorkoutUI();
  const modalAnimation = useModalAnimation("slide");
  const alert = useAppDialog();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { preferences } = usePreferences();
  const counter = useRef(0);
  const [initial] = useState(() => {
    try {
      const workout = id ? getWorkoutDetail(id) : null;
      if (!workout || workout.endedAt === null) return { draft: null, error: "Workout unavailable." };
      const draft: HistoryDraft = { name: workout.name, startedAt: workout.startedAt, endedAt: workout.endedAt,
        entries: workout.entries.map((entry) => ({ id: entry.id, exerciseId: entry.exerciseId,
          name: entry.exercise.name, supersetId: entry.supersetId, sets: entry.sets })) };
      return { draft, error: null };
    } catch (cause) { return { draft: null, error: cause instanceof Error ? cause.message : "Could not load workout." }; }
  });
  const [draft, setDraft] = useState<HistoryDraft | null>(initial.draft);
  const [error, setError] = useState<string | null>(initial.error);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState(false);
  const [search, setSearch] = useState("");
  const [catalogue, setCatalogue] = useState<ReturnType<typeof getCatalogue>>([]);

  usePreventRemove(dirty, ({ repeat }) => {
    alert("Discard edits?", "Your unsaved changes will be lost.", [
      { text: "Cancel", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: () => {
        setDirty(false);
        repeat();
      } },
    ]);
  });

  function change(next: HistoryDraft) { setDraft(next); setDirty(true); }
  function tempId() { counter.current += 1; return `new-${counter.current}`; }
  function updateEntry(entryId: string, update: (entry: HistoryDraft["entries"][number]) => HistoryDraft["entries"][number]) {
    if (draft) change({ ...draft, entries: draft.entries.map((entry) => entry.id === entryId ? update(entry) : entry) });
  }
  function removeEntry(entryId: string) {
    alert("Remove exercise?", "Its sets will also be removed when you save.", [
      { text: "Cancel", style: "cancel" }, { text: "Remove", style: "destructive", onPress: () => {
        if (draft) {
          const removed = draft.entries.find((entry) => entry.id === entryId);
          change({ ...draft, entries: draft.entries.filter((entry) => entry.id !== entryId)
            .map((entry) => removed?.supersetId && entry.supersetId === removed.supersetId ? { ...entry, supersetId: null } : entry) });
        }
      } },
    ]);
  }
  function openPicker() {
    try { setCatalogue(getCatalogue()); setSearch(""); setPicker(true); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load exercises."); }
  }
  function addExercise(exercise: ReturnType<typeof getCatalogue>[number]) {
    if (!draft) return;
    change({ ...draft, entries: [...draft.entries, { id: tempId(), exerciseId: exercise.id, name: exercise.name,
      sets: [{ id: tempId(), weightKg: null, reps: null, completed: false }] }] });
    setPicker(false);
  }
  function save() {
    if (!draft) return;
    try {
      saveHistory(id, draft);
      setDirty(false);
      setTimeout(() => router.back(), 0);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save workout."); }
  }
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Edit workout</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
      <Action title="Save" onPress={save} disabled={!draft || !dirty} />
    </View>
    <ErrorMessage message={error} />
    {draft && <ScrollView contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
      <Text style={ui.subtitle}>Workout name</Text>
      <TextInput style={ui.input} value={draft.name} maxLength={120}
        onChangeText={(name) => change({ ...draft, name })} accessibilityLabel="Workout name" />
      <DateTimeField label="Start" value={draft.startedAt} onChange={(startedAt) => change({ ...draft, startedAt })} />
      <DateTimeField label="End" value={draft.endedAt} onChange={(endedAt) => change({ ...draft, endedAt })} />
      <Text style={ui.subtitle}>Changed sets must be checked again before saving them as complete.</Text>
      {draft.entries.map((entry, entryIndex) => <View key={entry.id} style={ui.card}>
        <View style={ui.row}>
          <Text style={[ui.title, { flex: 1 }]}>{entry.name}</Text>
          <Action title="Remove" secondary onPress={() => removeEntry(entry.id)} />
        </View>
        <View style={ui.row}>
          <Action title="Move exercise up" secondary disabled={entryIndex === 0}
            onPress={() => change({ ...draft, entries: moveItem(draft.entries, entryIndex, -1) })} />
          <Action title="Move down" secondary disabled={entryIndex === draft.entries.length - 1}
            onPress={() => change({ ...draft, entries: moveItem(draft.entries, entryIndex, 1) })} />
        </View>
        {entry.supersetId && <Text style={ui.subtitle}>Superset · {draft.entries.find((other) => other.id !== entry.id && other.supersetId === entry.supersetId)?.name}</Text>}
        <SupersetAction entry={entry} entries={draft.entries} label={(item) => item.name}
          link={(otherId) => {
            const supersetId = tempId();
            change({ ...draft, entries: draft.entries.map((item) =>
              item.id === entry.id || item.id === otherId ? { ...item, supersetId } : item) });
          }}
          unlink={() => change({ ...draft, entries: draft.entries.map((item) =>
            item.supersetId === entry.supersetId ? { ...item, supersetId: null } : item) })} />
        {groupDropSets(entry.sets).map((group, index) => <View key={group[0].id} style={{ gap: 8 }}>
          {group.map((set, dropIndex) => <SetRow key={set.id} record={set} index={index}
          label={dropIndex ? `Drop ${dropIndex}` : undefined} unit={preferences.weightUnit}
          save={(values) => {
            if (set.parentSetId && values.completed && !entry.sets.find((item) => item.id === set.parentSetId)?.completed) {
              setError("Complete the parent set first."); return false;
            }
            setError(null);
            updateEntry(entry.id, (current) => ({ ...current, sets: current.sets.map((item) =>
              item.id === set.id ? { ...item, ...values } :
                item.parentSetId === set.id && !values.completed ? { ...item, completed: false } : item) }));
            return true;
          }}
          remove={() => alert("Remove set?", "This set and any attached drops will be removed when you save.", [
            { text: "Cancel", style: "cancel" }, { text: "Remove", style: "destructive", onPress: () =>
              updateEntry(entry.id, (current) => ({ ...current, sets: current.sets.filter((item) => item.id !== set.id && item.parentSetId !== set.id) })) },
          ])} />)}
          <View style={[ui.row, { flexWrap: "wrap" }]}>
            <Action title="Set up" secondary disabled={index === 0}
              onPress={() => updateEntry(entry.id, (current) => ({ ...current, sets: moveSetGroup(current.sets, index, -1) }))} />
            <Action title="Set down" secondary disabled={index === groupDropSets(entry.sets).length - 1}
              onPress={() => updateEntry(entry.id, (current) => ({ ...current, sets: moveSetGroup(current.sets, index, 1) }))} />
          </View>
          {group.slice(1).map((drop, dropIndex) => <View key={drop.id} style={ui.row}>
            <Text style={ui.subtitle}>Drop {dropIndex + 1}</Text>
            <Action title="Up" secondary disabled={dropIndex === 0}
              onPress={() => updateEntry(entry.id, (current) => ({ ...current, sets: moveDrop(current.sets, group[0].id, dropIndex, -1) }))} />
            <Action title="Down" secondary disabled={dropIndex === group.length - 2}
              onPress={() => updateEntry(entry.id, (current) => ({ ...current, sets: moveDrop(current.sets, group[0].id, dropIndex, 1) }))} />
          </View>)}
          <Action title="Add drop" secondary onPress={() => updateEntry(entry.id, (current) => ({
            ...current, sets: [...current.sets, { id: tempId(), parentSetId: group[0].id,
              weightKg: group[0].weightKg, reps: null, completed: false }],
          }))} />
        </View>)}
        <Action title="+ Add set" secondary onPress={() => updateEntry(entry.id, (current) => ({
          ...current, sets: [...current.sets, { id: tempId(), weightKg: null, reps: null, completed: false }],
        }))} />
      </View>)}
      <Action title="+ Add exercise" onPress={openPicker} />
    </ScrollView>}
    <Modal visible={picker} onRequestClose={() => setPicker(false)} animationType={modalAnimation}>
      <SafeAreaView style={ui.screen}>
        <View style={ui.header}>
          <Text style={[ui.title, { flex: 1 }]}>Select exercise</Text>
          <Action title="Close" secondary onPress={() => setPicker(false)} />
        </View>
        <View style={{ padding: 16 }}>
          <TextInput style={ui.input} placeholder="Search exercises..." placeholderTextColor={colors.muted}
            value={search} onChangeText={setSearch} accessibilityLabel="Search exercises" />
        </View>
        <FlatList data={catalogue.filter((exercise) => !exercise.hidden && exercise.name.toLowerCase().includes(search.trim().toLowerCase()))}
          keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => addExercise(item)} style={ui.card}>
            <Text style={ui.text}>{item.name}</Text><Text style={ui.subtitle}>{item.muscle} · {item.equipment}</Text>
          </Pressable>} />
      </SafeAreaView>
    </Modal>
  </SafeAreaView>;
}
