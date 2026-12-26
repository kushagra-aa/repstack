import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import * as repository from "../repositories/workout.repository";
import { Action, colors, ErrorMessage, ui } from "../components/WorkoutUI";

export function ExercisePickerScreen({ browse = false }: { browse?: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState("All");
  const [equipment, setEquipment] = useState("All");
  const [error, setError] = useState<string | null>(null);
  const [catalogue] = useState(() => {
    try { return { items: repository.getCatalogue(), error: null }; }
    catch (cause) { return { items: [], error: cause instanceof Error ? cause.message : "Could not load catalogue." }; }
  });
  const muscles = useMemo(() => ["All", ...new Set(catalogue.items.map((e) => e.muscle))].sort((a, b) => a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)), [catalogue]);
  const equipmentOptions = useMemo(() => ["All", ...new Set(catalogue.items.map((e) => e.equipment))].sort((a, b) => a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)), [catalogue]);
  const filtered = catalogue.items.filter((e) =>
    e.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (muscle === "All" || e.muscle === muscle) && (equipment === "All" || e.equipment === equipment));

  function add(id: string) {
    try {
      const active = repository.getActiveWorkout();
      if (!active) throw new Error("No active workout.");
      repository.addExercise(active.id, id);
      router.back();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not add exercise."); }
  }

  function filters(options: string[], selected: string, select: (value: string) => void, label: string) {
    return <View style={{ gap: 6 }}>
      <Text style={ui.subtitle}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {options.map((option) => <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: option === selected }}
          onPress={() => select(option)} style={{ borderRadius: 10, paddingHorizontal: 12, minHeight: 44, justifyContent: "center",
            borderWidth: 1, borderColor: option === selected ? colors.accent : colors.border,
            backgroundColor: option === selected ? "#351650" : colors.surface }}>
          <Text style={ui.text}>{option}</Text>
        </Pressable>)}
      </ScrollView>
    </View>;
  }

  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>{browse ? "Exercise library" : "Select exercise"}</Text>
      <Action title={browse ? "Back" : "Close"} secondary onPress={() => router.back()} />
    </View>
    <View style={{ padding: 16, gap: 12 }}>
      <TextInput accessibilityLabel="Search exercises" placeholder="Search exercises..." placeholderTextColor={colors.muted}
        value={search} onChangeText={setSearch} style={ui.input} />
      {filters(muscles, muscle, setMuscle, "Muscle group")}
      {filters(equipmentOptions, equipment, setEquipment, "Equipment")}
    </View>
    <ErrorMessage message={error ?? catalogue.error} />
    <FlatList data={filtered} keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 8 }}
      ListEmptyComponent={<Text style={ui.subtitle}>No matching exercises.</Text>}
      renderItem={({ item }) => <Pressable disabled={browse} accessibilityRole={browse ? undefined : "button"} accessibilityLabel={browse ? item.name : `Add ${item.name}`}
        onPress={() => add(item.id)} style={[ui.card, ui.row]}>
        <View style={{ flex: 1 }}>
          <Text style={[ui.text, { fontWeight: "700" }]}>{item.name}</Text>
          <Text style={ui.subtitle}>{item.muscle} · {item.equipment}</Text>
        </View>
        {!browse && <Text style={{ color: colors.accent, fontSize: 24 }}>+</Text>}
      </Pressable>} />
  </SafeAreaView>;
}
