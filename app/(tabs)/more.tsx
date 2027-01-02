import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { Action } from "@/features/workouts/components/WorkoutUI";

export default function MoreScreen() {
  const { ui } = useWorkoutUI();
  const router = useRouter();
  return <SafeAreaView style={ui.screen}>
    <View style={ui.content}>
      <Text style={ui.title}>More</Text>
      <Action title="Exercises" secondary onPress={() => router.push("/exercises")} />
      <Action title="Progress" secondary onPress={() => router.push("/progress")} />
      <Action title="Vault" secondary onPress={() => router.push("/vault")} />
      <Action title="Settings" secondary onPress={() => router.push("/settings")} />
    </View>
  </SafeAreaView>;
}
