import { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { setExercisePreference } from "@/features/exercises/exercise.repository";

import { Action, ErrorMessage } from "../components/WorkoutUI";
import * as repository from "../repositories/workout.repository";

export function ExercisePickerScreen({ browse = false }: { browse?: boolean }) {
  const { colors, ui, color } = useWorkoutUI();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState("All");
  const [equipment, setEquipment] = useState("All");
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<ReturnType<typeof repository.getCatalogue>>([]);
  useFocusEffect(useCallback(() => {
    try { setItems(repository.getCatalogue()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load catalogue."); }
  }, []));
  const catalogue = useMemo(() => ({ items }), [items]);
  const muscles = useMemo(() => ["All", ...new Set(catalogue.items.map((e) => e.muscle))].sort((a, b) => a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)), [catalogue]);
  const equipmentOptions = useMemo(() => ["All", ...new Set(catalogue.items.map((e) => e.equipment))].sort((a, b) => a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)), [catalogue]);
  const filtered = catalogue.items.filter((e) =>
    (browse || !e.hidden) &&
    e.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (muscle === "All" || e.muscle === muscle) && (equipment === "All" || e.equipment === equipment))
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name));

  function preference(id: string, field: "favorite" | "hidden", value: boolean) {
    try { setExercisePreference(id, field, value); setItems(repository.getCatalogue()); setError(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update exercise."); }
  }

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
            backgroundColor: option === selected ? color("#351650") : colors.surface }}>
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
      <Action title="Create custom exercise" secondary onPress={() => router.push("/exercise-form")} />
    </View>
    <ErrorMessage message={error} />
    <FlatList data={filtered} keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 8 }}
      ListEmptyComponent={<Text style={ui.subtitle}>No matching exercises.</Text>}
      renderItem={({ item }) => <View style={ui.card}>
        <Pressable accessibilityRole="button" accessibilityLabel={browse ? `View ${item.name} details` : `Add ${item.name}`}
        onPress={() => browse ? router.push({ pathname: "/exercise-details", params: { id: item.id } }) : add(item.id)} style={ui.row}>
        <View style={{ flex: 1 }}>
          <Text style={[ui.text, { fontWeight: "700" }]}>{item.favorite ? "★ " : ""}{item.name}</Text>
          <Text style={ui.subtitle}>{item.muscle} · {item.equipment}{item.hidden ? " · Hidden" : ""}{item.isCustom ? " · Custom" : ""}</Text>
        </View>
        {!browse && <Text style={{ color: colors.accent, fontSize: 24 }}>+</Text>}
        </Pressable>
        {browse && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Action secondary title={item.favorite ? "Unfavorite" : "Favorite"} onPress={() => preference(item.id, "favorite", !item.favorite)} />
          <Action secondary title={item.hidden ? "Restore" : "Hide"} onPress={() => preference(item.id, "hidden", !item.hidden)} />
          {item.isCustom && <Action secondary title="Edit" onPress={() => router.push({ pathname: "/exercise-form", params: { id: item.id } })} />}
        </View>}
      </View>} />
  </SafeAreaView>;
}
