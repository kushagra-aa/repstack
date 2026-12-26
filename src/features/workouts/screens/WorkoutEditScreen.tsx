import { useRef, useState } from "react";
import { Alert, FlatList, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useNavigation, usePreventRemove } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { DateTimeField } from "../components/DateTimeField";
import { SetRow } from "../components/SetRow";
import { Action, colors, ErrorMessage, ui } from "../components/WorkoutUI";
import { getWorkoutDetail, type HistoryDraft } from "../repositories/history.repository";
import { getCatalogue } from "../repositories/workout.repository";
import { saveHistory } from "../services/workout.service";

export function WorkoutEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { preferences } = usePreferences();
  const navigation = useNavigation();
  const counter = useRef(0);
  const [initial] = useState(() => {
    try {
      const workout = id ? getWorkoutDetail(id) : null;
      if (!workout || workout.endedAt === null) return { draft: null, error: "Workout unavailable." };
      const draft: HistoryDraft = { name: workout.name, startedAt: workout.startedAt, endedAt: workout.endedAt,
        entries: workout.entries.map((entry) => ({ id: entry.id, exerciseId: entry.exerciseId,
          name: entry.exercise.name, sets: entry.sets })) };
      return { draft, error: null };
    } catch (cause) { return { draft: null, error: cause instanceof Error ? cause.message : "Could not load workout." }; }
  });
  const [draft, setDraft] = useState<HistoryDraft | null>(initial.draft);
  const [error, setError] = useState<string | null>(initial.error);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState(false);
  const [search, setSearch] = useState("");
  const [catalogue, setCatalogue] = useState<ReturnType<typeof getCatalogue>>([]);

  usePreventRemove(dirty, ({ data }) => {
    Alert.alert("Discard edits?", "Your unsaved changes will be lost.", [
      { text: "Cancel", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: () => {
        setDirty(false);
        setTimeout(() => navigation.dispatch(data.action), 0);
      } },
    ]);
  });

  function change(next: HistoryDraft) { setDraft(next); setDirty(true); }
  function tempId() { counter.current += 1; return `new-${counter.current}`; }
  function updateEntry(entryId: string, update: (entry: HistoryDraft["entries"][number]) => HistoryDraft["entries"][number]) {
    if (draft) change({ ...draft, entries: draft.entries.map((entry) => entry.id === entryId ? update(entry) : entry) });
  }
  function removeEntry(entryId: string) {
    Alert.alert("Remove exercise?", "Its sets will also be removed when you save.", [
      { text: "Cancel", style: "cancel" }, { text: "Remove", style: "destructive", onPress: () => {
        if (draft) change({ ...draft, entries: draft.entries.filter((entry) => entry.id !== entryId) });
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
      {draft.entries.map((entry) => <View key={entry.id} style={ui.card}>
        <View style={ui.row}>
          <Text style={[ui.title, { flex: 1 }]}>{entry.name}</Text>
          <Action title="Remove" secondary onPress={() => removeEntry(entry.id)} />
        </View>
        {entry.sets.map((set, index) => <SetRow key={set.id} record={set} index={index} unit={preferences.weightUnit}
          save={(values) => {
            updateEntry(entry.id, (current) => ({ ...current, sets: current.sets.map((item) => item.id === set.id ? { ...item, ...values } : item) }));
            return true;
          }}
          remove={() => Alert.alert("Remove set?", "This set will be removed when you save.", [
            { text: "Cancel", style: "cancel" }, { text: "Remove", style: "destructive", onPress: () =>
              updateEntry(entry.id, (current) => ({ ...current, sets: current.sets.filter((item) => item.id !== set.id) })) },
          ])} />)}
        <Action title="+ Add set" secondary onPress={() => updateEntry(entry.id, (current) => ({
          ...current, sets: [...current.sets, { id: tempId(), weightKg: null, reps: null, completed: false }],
        }))} />
      </View>)}
      <Action title="+ Add exercise" onPress={openPicker} />
    </ScrollView>}
    <Modal visible={picker} onRequestClose={() => setPicker(false)} animationType="slide">
      <SafeAreaView style={ui.screen}>
        <View style={ui.header}>
          <Text style={[ui.title, { flex: 1 }]}>Select exercise</Text>
          <Action title="Close" secondary onPress={() => setPicker(false)} />
        </View>
        <View style={{ padding: 16 }}>
          <TextInput style={ui.input} placeholder="Search exercises..." placeholderTextColor={colors.muted}
            value={search} onChangeText={setSearch} accessibilityLabel="Search exercises" />
        </View>
        <FlatList data={catalogue.filter((exercise) => exercise.name.toLowerCase().includes(search.trim().toLowerCase()))}
          keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => addExercise(item)} style={ui.card}>
            <Text style={ui.text}>{item.name}</Text><Text style={ui.subtitle}>{item.muscle} · {item.equipment}</Text>
          </Pressable>} />
      </SafeAreaView>
    </Modal>
  </SafeAreaView>;
}
