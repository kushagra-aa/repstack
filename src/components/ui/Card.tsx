import { View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

export function Card({ children }: { children: React.ReactNode }) {
  const { ui } = useWorkoutUI();
  return <View style={ui.card}>{children}</View>;
}
