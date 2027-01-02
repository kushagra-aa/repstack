import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { useModalAnimation } from "@/features/settings/components/MotionPreferencesProvider";

import { Action } from "./WorkoutUI";

type Entry = { id: string; exerciseId: string; supersetId?: string | null };

export function SupersetAction<T extends Entry>({ entry, entries, label, link, unlink }: {
  entry: T; entries: T[]; label: (entry: T) => string;
  link: (otherId: string) => void; unlink: () => void;
}) {
  const { ui } = useWorkoutUI();
  const modalAnimation = useModalAnimation("slide");
  const [open, setOpen] = useState(false);
  const choices = entries.filter((other) => other.id !== entry.id &&
    other.exerciseId !== entry.exerciseId && !other.supersetId);
  return <>
    <Action secondary title={entry.supersetId ? "Unlink superset" : "Pair exercises"}
      disabled={!entry.supersetId && choices.length === 0}
      onPress={() => entry.supersetId ? unlink() : setOpen(true)} />
    <Modal visible={open} animationType={modalAnimation} onRequestClose={() => setOpen(false)}>
      <SafeAreaView style={ui.screen}>
        <View style={ui.header}>
          <Text style={[ui.title, { flex: 1 }]}>Pair with exercise</Text>
          <Action secondary title="Close" onPress={() => setOpen(false)} />
        </View>
        <ScrollView contentContainerStyle={ui.content}>
          {choices.map((other) => <Pressable key={other.id} accessibilityRole="button" style={ui.card}
            onPress={() => { setOpen(false); link(other.id); }}>
            <Text style={ui.text}>{label(other)}</Text>
          </Pressable>)}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  </>;
}
