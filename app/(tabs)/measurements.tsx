import { useState } from "react";
import { Plus } from "lucide-react-native";
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MeasurementForm } from "@/components/measurement/MeasurementForm";
import { MeasurementSessionForm } from "@/components/measurement/MeasurementSessionForm";
import MeasurementList from "@/components/measurement/MeasurementList";
import { getMeasurementLabel, MEASUREMENT_TYPES, type MeasurementType } from "@/constants/measurements";
import { type Measurement, type NewMeasurement } from "@/db/models";
import { useMeasurements } from "@/hooks/useMeasurements";
import { Action, colors, ErrorMessage, ui } from "@/features/workouts/components/WorkoutUI";
import { type getMeasurementSession, type MeasurementSessionInput } from "@/services/measurement-sessions.service";

export default function MeasurementsScreen() {
  const [selected, setSelected] = useState<Measurement | null>(null);
  const [selectedSession, setSelectedSession] = useState<ReturnType<typeof getMeasurementSession> | null>(null);
  const [form, setForm] = useState<"measurement" | "session" | null>(null);
  const { measurements, sessions, loading, error, filter, setFilter, editMeasurement, removeMeasurement,
    openSession, saveSession, removeSession, reload } = useMeasurements();

  function edit(id: number) {
    setSelected(measurements.find((item) => item.id === id) ?? null);
    setForm("measurement");
  }

  function add() {
    setSelectedSession(null);
    setForm("session");
  }

  function editSession(id: string) {
    const session = openSession(id);
    if (session) { setSelectedSession(session); setForm("session"); }
  }

  async function submit(data: NewMeasurement) {
    if (selected) await editMeasurement(selected.id, data);
    else throw new Error("Measurement no longer exists.");
    setForm(null);
  }

  async function remove() {
    if (!selected) throw new Error("Measurement no longer exists.");
    await removeMeasurement(selected.id);
    setForm(null);
    setSelected(null);
  }

  async function submitSession(data: MeasurementSessionInput) {
    await saveSession(data, selectedSession?.id);
    setForm(null); setSelectedSession(null);
  }

  async function deleteSession() {
    if (!selectedSession) throw new Error("Measurement session no longer exists.");
    await removeSession(selectedSession.id);
    setForm(null); setSelectedSession(null);
  }

  function changeFilter(type?: MeasurementType) {
    setFilter(type);
  }

  return <SafeAreaView edges={["top"]} style={[ui.screen, { paddingTop: 12 }]}>
    <View style={{ paddingHorizontal: 16, gap: 12 }}>
      <View style={ui.row}>
        <Text style={[ui.title, { flex: 1 }]}>Body measurements</Text>
        <Action title="Add" icon={<Plus size={18} color={colors.text} />} onPress={add} />
      </View>
      <Text style={ui.subtitle}>Your measurement history</Text>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ height: 72, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}>
      {[undefined, ...MEASUREMENT_TYPES].map((type) => {
        const active = filter === type;
        return <Pressable key={type ?? "all"} accessibilityRole="button" accessibilityState={{ selected: active }}
          onPress={() => changeFilter(type)}
          style={{ minHeight: 48, paddingHorizontal: 14, justifyContent: "center", borderRadius: 12,
            backgroundColor: active ? "#351650" : colors.surface, borderWidth: 1,
            borderColor: active ? colors.accent : colors.border }}>
          <Text style={[ui.text, { fontWeight: active ? "700" : "500" }]}>{type ? getMeasurementLabel(type) : "All"}</Text>
        </Pressable>;
      })}
    </ScrollView>
    <View style={{ paddingHorizontal: 16, gap: 12 }}>
      <ErrorMessage message={error} />
      {error && <Action title="Retry" secondary onPress={reload} />}
      {loading && <ActivityIndicator />}
      {!loading && !error && !measurements.length && <View style={ui.card}>
        <Text style={ui.text}>No measurements in this selection.</Text>
        <Text style={ui.subtitle}>{filter ? "Choose another filter or add a measurement." : "Add a measurement to start your history."}</Text>
      </View>}
    </View>
    {!loading && !error && <MeasurementList measurements={measurements} sessions={sessions}
      handleEditClick={edit} onEditSession={editSession} />}
    <Modal visible={!!form} animationType="slide" onRequestClose={() => setForm(null)}>
      <SafeAreaView style={ui.screen}>
        <View style={ui.header}>
          <Text style={[ui.title, { flex: 1 }]}>{form === "session"
            ? selectedSession ? "Edit session" : "Add session" : "Edit measurement"}</Text>
          <Action title="Close" secondary onPress={() => setForm(null)} />
        </View>
        {form && <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
          {form === "session" ? <MeasurementSessionForm key={selectedSession?.id ?? "new"} session={selectedSession}
            onSave={submitSession} onDelete={selectedSession ? deleteSession : undefined} /> :
            <MeasurementForm key={selected?.id} onSubmit={submit} onDelete={selected ? remove : undefined} selected={selected} />}
        </ScrollView>}
      </SafeAreaView>
    </Modal>
  </SafeAreaView>;
}
