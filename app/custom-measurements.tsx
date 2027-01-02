import { useCallback, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { CUSTOM_MEASUREMENT_UNITS, type CustomMeasurementUnit } from "@/constants/custom-measurements";
import { type CustomMeasurementType } from "@/db/models";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";
import { archiveCustomMeasurementType, getCustomMeasurementTypes, saveCustomMeasurementType } from "@/services/custom-measurement-types.service";

export default function CustomMeasurementsScreen() {
  const { ui, color } = useWorkoutUI();
  const router = useRouter();
  const [types, setTypes] = useState<CustomMeasurementType[]>([]);
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<CustomMeasurementType | null>(null);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState<CustomMeasurementUnit>("kg");
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    try { setTypes(getCustomMeasurementTypes()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load custom types."); }
  }, []);
  useFocusEffect(reload);

  function edit(item: CustomMeasurementType | null) {
    setSelected(item); setName(item?.name ?? ""); setUnit(item?.unit ?? "kg"); setError(null); setEditing(true);
  }
  function save() {
    try { saveCustomMeasurementType({ name, unit }, selected?.id); setEditing(false); reload(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save custom type."); }
  }
  function archive(item: CustomMeasurementType) {
    try { archiveCustomMeasurementType(item.id, !item.archived); reload(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update custom type."); }
  }
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>{editing ? selected ? "Edit custom type" : "New custom type" : "Custom types"}</Text>
      <Action title={editing ? "Cancel" : "Back"} secondary onPress={() => {
        if (editing) { setEditing(false); reload(); } else router.back();
      }} />
    </View>
    <ErrorMessage message={error} />
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
      {editing ? <>
        <Text style={ui.text}>Name</Text>
        <TextInput accessibilityLabel="Custom type name" value={name} onChangeText={setName} maxLength={40}
          style={ui.input} placeholder="Measurement name" placeholderTextColor={color("#A9A2AE")} />
        <Text style={ui.text}>Unit</Text>
        <View style={[ui.row, { flexWrap: "wrap" }]}>
          {CUSTOM_MEASUREMENT_UNITS.map((option) => <Action key={option} title={option} secondary={unit !== option}
            disabled={!!selected?.unitLocked && unit !== option} onPress={() => setUnit(option)} />)}
        </View>
        {selected?.unitLocked && <Text style={ui.subtitle}>The unit is locked because this type has recorded data.</Text>}
        <Action title="Save type" onPress={save} />
      </> : <>
        <Action title="Add custom type" onPress={() => edit(null)} />
        {!types.length && <Text style={ui.subtitle}>No custom measurement types yet.</Text>}
        {types.map((item) => <View key={item.id} style={ui.card}>
          <Text style={ui.title}>{item.name}</Text>
          <Text style={ui.subtitle}>{item.unit} · {item.archived ? "Archived" : "Active"}</Text>
          <View style={ui.row}>
            <Action title="Edit" secondary onPress={() => edit(item)} />
            <Action title={item.archived ? "Restore" : "Archive"} secondary onPress={() => archive(item)} />
          </View>
        </View>)}
      </>}
    </ScrollView>
  </SafeAreaView>;
}
