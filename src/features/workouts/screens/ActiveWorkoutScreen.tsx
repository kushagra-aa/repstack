import { ChevronDown, ChevronRight, Plus } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppDialog } from "@/components/overlays/AppDialog";
import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { usePreferences } from "@/features/settings/hooks/usePreferences";
import { formatWeight } from "@/features/settings/services/preferences";

import { SetRow } from "../components/SetRow";
import { SupersetAction } from "../components/SupersetAction";
import { RestTimer } from "../components/RestTimer";
import { clearRest, getRestTimer, startRest, toggleRest } from "../repositories/rest-timer.repository";
import { Action, ErrorMessage } from "../components/WorkoutUI";
import * as repository from "../repositories/workout.repository";
import { saveSet } from "../services/workout.service";
import { formatDuration, workoutTotals } from "../services/workout.metrics";
import { groupSupersets } from "../services/supersets";
import { groupDropSets } from "../services/drop-sets";

export function ActiveWorkoutScreen() {
  const { colors, ui, color } = useWorkoutUI();
  const alert = useAppDialog();
  const router = useRouter();
  const { preferences, error: settingsError } = usePreferences();
  const [workout, setWorkout] = useState<ReturnType<typeof repository.getActiveWorkout>>(null);
  const [timer, setTimer] = useState<ReturnType<typeof getRestTimer>>(null);
  const workoutId = workout?.id;
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const known = useRef<string[]>([]);
  function feedback() {
    if (preferences.haptics) void import("expo-haptics").then((h) => h.selectionAsync()).catch(() => {});
  }
  useEffect(() => {
    if (!workout) return;
    const ids = workout.entries.map((entry) => entry.id);
    if (ids.some((id) => !known.current.includes(id))) {
      setCollapsed(new Set(ids.slice(0, -1)));
      if (known.current.length) feedback();
    }
    known.current = ids;
    // Track additions by ID so ordinary set edits preserve expansion.
     
  }, [workout]);
  const [error, setError] = useState<string | null>(null);

  const reloadTimer = useCallback(() => {
    try { setTimer(workoutId ? getRestTimer(workoutId) : null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load rest timer."); }
  }, [workoutId]);
  useEffect(() => { reloadTimer(); }, [reloadTimer]);
  useFocusEffect(useCallback(() => { reloadTimer(); }, [reloadTimer]));

  function timerAction(action: () => void) {
    try { action(); reloadTimer(); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update rest timer."); }
  }

  const reload = useCallback(() => {
    try { setWorkout(repository.getActiveWorkout()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load workout."); }
  }, []);

  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  function mutate(action: () => void) {
    try {
      action();
      setWorkout(repository.getActiveWorkout());
      setError(null);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save workout.");
      return false;
    }
  }

  function finish() {
    if (!workout) return;
    const allSets = workout.entries.flatMap((entry) => entry.sets);
    const hasCompleted = allSets.some((set) => set.completed);
    const incomplete = allSets.some((set) => !set.completed);
    const discard = !hasCompleted;
    const totals = workoutTotals(workout.startedAt, Date.now(), allSets);
    const complete = () => {
      if (mutate(() => repository.finishWorkout(workout.id, discard))) {
        if (discard) router.replace("/");
        else {
          if (preferences.haptics) {
            void import("expo-haptics")
              .then((haptics) => haptics.notificationAsync(haptics.NotificationFeedbackType.Success))
              .catch((cause: unknown) => console.warn("Workout completion haptics unavailable.", cause));
          }
          router.replace({ pathname: "/workout-complete", params: { id: workout.id } });
        }
      }
    };
    alert(
      discard ? "Discard workout?" : "Finish workout?",
      discard ? "There are no completed sets. This workout will be discarded." :
        `${formatDuration(totals.durationSeconds)} · ${totals.sets} sets · ${totals.reps} reps · ${formatWeight(totals.volume, preferences.weightUnit)} ${preferences.weightUnit}` +
          (incomplete ? "\nIncomplete sets will be kept but excluded from totals." : ""),
      [{ text: "Cancel", style: "cancel" }, { text: discard ? "Discard" : "Finish", style: discard ? "destructive" : "default", onPress: complete }],
    );
  }

  function confirmRemove(title: string, message: string, action: () => void) {
    alert(title, message, [{ text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => { mutate(action); } }]);
  }

  function renderSet(entry: NonNullable<typeof workout>["entries"][number], set: NonNullable<typeof workout>["entries"][number]["sets"][number],
    index: number, dropIndex = 0) {
    if (!set || !workout) return null;
    return <View key={set.id}>
      {!dropIndex && entry.previous?.sets[index] && <Text style={ui.subtitle}>
        Previous · {formatWeight(entry.previous.sets[index].weightKg ?? 0, preferences.weightUnit)} {preferences.weightUnit} × {entry.previous.sets[index].reps}
      </Text>}
      <SetRow key={preferences.weightUnit} record={set} index={index} label={dropIndex ? `Drop ${dropIndex}` : undefined} unit={preferences.weightUnit} inputMethod={preferences.numericInput} handedness={preferences.handedness}
        save={(values) => {
          const saved = mutate(() => saveSet(workout.id, entry.id, set.id, values));
          if (saved && values.completed && !set.completed) {
            feedback();
            if (preferences.autoRest && !set.parentSetId) {
              const partner = entry.supersetId ? workout.entries.find((item) => item.id !== entry.id && item.supersetId === entry.supersetId) : null;
              const partnerSet = partner ? groupDropSets(partner.sets)[index]?.[0] : null;
              if (!partner || !partnerSet || partnerSet.completed) {
                timerAction(() => startRest(workout.id, preferences.restSeconds));
              }
            }
          }
          return saved;
        }}
      remove={() => confirmRemove("Remove set?", "This set and any attached drops will be removed.",
          () => repository.removeSet(workout.id, entry.id, set.id))} />
      {!dropIndex && <Action title="Add drop" secondary onPress={() => {
        mutate(() => repository.addDropSet(workout.id, entry.id, set.id));
      }} />}
    </View>;
  }

  function renderSetGroup(entry: NonNullable<typeof workout>["entries"][number], index: number) {
    const group = groupDropSets(entry.sets)[index];
    return group?.map((set, dropIndex) => renderSet(entry, set, index, dropIndex));
  }

  function entryActions(entry: NonNullable<typeof workout>["entries"][number]) {
    if (!workout) return null;
    return <View style={{ gap: 8 }}>
      <SupersetAction entry={entry} entries={workout.entries} label={(item) => item.exercise.name}
        link={(other) => {
          if (mutate(() => repository.linkSuperset(workout.id, entry.id, other))) {
            setCollapsed((old) => { const next = new Set(old); next.delete(entry.id); next.delete(other); return next; });
          }
        }}
        unlink={() => { mutate(() => repository.unlinkSuperset(workout.id, entry.id)); }} />
      <Action title="Add set" secondary icon={<Plus size={18} color={colors.text} />}
        onPress={() => { if (mutate(() => repository.addSet(workout.id, entry.id))) feedback(); }} />
      <Action title="Remove exercise" secondary onPress={() => confirmRemove("Remove exercise?",
        "This removes the exercise and its sets from this workout.", () => repository.removeExercise(workout.id, entry.id))} />
    </View>;
  }

  return <SafeAreaView style={ui.screen}>
    <View style={[ui.header, preferences.handedness === "left" && { flexDirection: "row-reverse" }]}>
      <Action title="Minimize" secondary onPress={() => router.replace("/")} />
      <View style={{ flex: 1 }}>
        <Text style={[ui.text, { fontWeight: "700" }]} numberOfLines={1}>{workout?.name ?? "Workout"}</Text>
        <Text style={ui.subtitle}>Active workout</Text>
      </View>
      <Action title="Finish" onPress={finish} disabled={!workout} />
    </View>
    <ErrorMessage message={error ?? settingsError} />
    {!workout ? <View style={ui.content}>
      <Text style={ui.subtitle}>No active workout.</Text>
      <Action title="Back to Home" onPress={() => router.replace("/")} />
    </View> : <>
    <ScrollView contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled">
      {workout.entries.length === 0 && <View style={[ui.card, { alignItems: "center", paddingVertical: 32 }]}>
        <Text style={ui.title}>Ready to lift</Text>
        <Text style={ui.subtitle}>Add your first exercise to start logging sets.</Text>
      </View>}
      {groupSupersets(workout.entries).map((group) => group.length > 1 ? <View key={group[0].id} style={ui.card}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: !collapsed.has(group[0].id) }}
          onPress={() => setCollapsed((old) => {
            const next = new Set(old);
            if (next.has(group[0].id)) next.delete(group[0].id); else next.add(group[0].id);
            return next;
          })} style={{ minHeight: 48, justifyContent: "center" }}>
          <View style={ui.row}>
            {collapsed.has(group[0].id) ? <ChevronRight size={20} color={colors.muted} /> : <ChevronDown size={20} color={colors.muted} />}
            <Text style={ui.title}>Superset</Text>
          </View>
          <Text style={ui.subtitle}>{group.map((entry) => entry.exercise.name).join(" + ")}</Text>
        </Pressable>
        {!collapsed.has(group[0].id) && <>
        {Array.from({ length: Math.max(...group.map((entry) => groupDropSets(entry.sets).length)) }, (_, index) =>
          <View key={index} style={{ gap: 8 }}>
            <Text style={ui.subtitle}>Round {index + 1}</Text>
            {group.map((entry) => groupDropSets(entry.sets)[index] && <View key={entry.id}>
              <Text style={ui.text}>{entry.exercise.name}</Text>
              {renderSetGroup(entry, index)}
            </View>)}
          </View>)}
        {group.map((entry) => <View key={entry.id} style={{ gap: 6 }}>
          <Text style={ui.text}>{entry.exercise.name}</Text>
          {entryActions(entry)}
        </View>)}
        </>}
      </View> : group.map((entry) => <View key={entry.id} style={ui.card}>
        <View style={ui.row}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: !collapsed.has(entry.id) }}
            onPress={() => setCollapsed((old) => { const next = new Set(old); if (next.has(entry.id)) next.delete(entry.id); else next.add(entry.id); return next; })}
            style={{ flex: 1, minHeight: 48, justifyContent: "center" }}>
            <View style={ui.row}>
              {collapsed.has(entry.id) ? <ChevronRight size={20} color={colors.muted} /> : <ChevronDown size={20} color={colors.muted} />}
              <Text style={[ui.title, { flex: 1 }]}>{entry.exercise.name}</Text>
            </View>
            <Text style={ui.subtitle}>{entry.sets.filter((set) => !set.parentSetId && set.completed).length}/{groupDropSets(entry.sets).length} sets complete · {entry.exercise.equipment}</Text>
          </Pressable>
          <Action title="Remove" secondary onPress={() => confirmRemove("Remove exercise?",
            "This removes the exercise and its sets from this workout.", () => repository.removeExercise(workout.id, entry.id))} />
        </View>
        {!collapsed.has(entry.id) && <>
        {groupDropSets(entry.sets).map((_, index) => renderSetGroup(entry, index))}
        {entryActions(entry)}
        </>}
      </View>))}
    </ScrollView>
    <View style={{ padding: 16, borderTopWidth: 1, borderColor: color("#303034") }}>
      <RestTimer timer={timer} duration={preferences.restSeconds}
        start={() => timerAction(() => startRest(workout.id, preferences.restSeconds))}
        toggle={() => timerAction(() => toggleRest(workout.id))}
        clear={() => timerAction(() => clearRest(workout.id))} />
      <Action title="Add exercise" icon={<Plus size={18} color={colors.text} />} onPress={() => { feedback(); router.push("/exercise-picker"); }} />
    </View></>}
  </SafeAreaView>;
}
