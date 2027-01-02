import { Text } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

export function Heading({ children }: { children: React.ReactNode }) {
  const { ui } = useWorkoutUI();
  return <Text accessibilityRole="header" style={ui.title}>{children}</Text>;
}
