import { View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

export function Screen({ children }: { children: React.ReactNode }) {
  const { ui } = useWorkoutUI();
  return <View style={[ui.screen, { paddingHorizontal: 16, paddingTop: 16 }]}>{children}</View>;
}
