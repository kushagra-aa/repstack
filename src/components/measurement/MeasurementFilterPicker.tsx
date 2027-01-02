import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { useModalAnimation } from "@/features/settings/components/MotionPreferencesProvider";
import { getMeasurementLabel, isMeasurementType, MEASUREMENT_GROUPS, type MeasurementFilter } from "@/constants/measurements";
import { type CustomMeasurementType } from "@/db/models";
import { Action } from "@/features/workouts/components/WorkoutUI";

export function MeasurementFilterPicker({ value, customTypes, onChange, single = false }: {
  value?: MeasurementFilter; customTypes: CustomMeasurementType[]; onChange: (value?: MeasurementFilter) => void; single?: boolean;
}) {
  const { colors, ui } = useWorkoutUI();
  const modalAnimation = useModalAnimation("slide");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const custom = value?.startsWith("custom:") ? customTypes.find((item) => item.id === value.slice(7)) : null;
  const current = custom ? `${custom.name}${custom.archived ? " (archived)" : ""}` :
    value && isMeasurementType(value) ? getMeasurementLabel(value) : "All";
  const options: { label: string; value: MeasurementFilter | undefined }[] = [
    ...(!single ? [{ label: "All", value: undefined }] : []),
    ...MEASUREMENT_GROUPS.flatMap((group) => group.types.map((type) => ({ label: getMeasurementLabel(type), value: type }))),
    ...customTypes.map((item): { label: string; value: MeasurementFilter } => ({
      label: `${item.name}${item.archived ? " (archived)" : ""}`, value: `custom:${item.id}`,
    })),
  ].filter((option) => option.label.toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    <Action title={`${single ? "Measurement" : "Filter"} · ${current}`} secondary onPress={() => { setSearch(""); setOpen(true); }} />
    <Modal visible={open} animationType={modalAnimation} onRequestClose={() => setOpen(false)}>
      <SafeAreaView style={ui.screen}>
        <View style={ui.header}>
          <Text style={[ui.title, { flex: 1 }]}>{single ? "Select measurement" : "Filter measurements"}</Text>
          <Action title="Close" secondary onPress={() => setOpen(false)} />
        </View>
        <View style={{ padding: 16 }}>
          <TextInput accessibilityLabel="Search measurement types" style={ui.input} value={search} onChangeText={setSearch}
            placeholder="Search types" placeholderTextColor={colors.muted} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
          {!options.length && <Text style={ui.subtitle}>No matching types.</Text>}
          {options.map((option) => <Pressable key={option.value ?? "all"} accessibilityRole="button"
            accessibilityState={{ selected: value === option.value }} style={[ui.card,
              value === option.value && { borderColor: colors.accent }]}
            onPress={() => { onChange(option.value); setOpen(false); }}>
            <Text style={ui.text}>{option.label}</Text>
          </Pressable>)}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  </>;
}
