import { useRouter } from "expo-router";
import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, Text, View } from "react-native";
import { House, Dumbbell, Plus, Ruler, Menu } from "lucide-react-native";

import { useAppDialog } from "@/components/overlays/AppDialog";
import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { startWorkout } from "@/features/workouts/repositories/workout.repository";


function Dock({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useWorkoutUI();
  const alert = useAppDialog();
  const router = useRouter();
  const items = [
    { name: "index", label: "Home", Icon: House },
    { name: "workouts", label: "Workouts", Icon: Dumbbell },
    { name: "quick", label: "Quick Log", Icon: Plus },
    { name: "measurements", label: "Body", Icon: Ruler },
    { name: "more", label: "More", Icon: Menu },
  ];
  function press(name: string) {
    if (name === "quick") {
      try { startWorkout(); router.push("/workout"); }
      catch (cause) { alert("Could not open workout", cause instanceof Error ? cause.message : "Please try again."); }
      return;
    }
    const route = state.routes.find((item) => item.name === name);
    if (!route) return;
    const selected = state.routes[state.index].key === route.key;
    const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
    if (!selected && !event.defaultPrevented) navigateToTab(route.key);
  }
  return <View style={{ backgroundColor: colors.background, paddingHorizontal: 10, paddingTop: 6, paddingBottom: Math.max(6, insets.bottom) }}>
    <View style={{ flexDirection: "row", backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, paddingVertical: 4 }}>
      {items.map(({ name, label, Icon }) => {
        const selected = state.routes[state.index]?.name === name;
        const color = name === "quick" || selected ? colors.accent : colors.muted;
        return <Pressable key={name} accessibilityRole="button" accessibilityLabel={label}
          accessibilityState={{ selected }} onPress={() => press(name)}
          style={{ flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center", gap: 2 }}>
          <Icon size={name === "quick" ? 25 : 21} color={color} />
          <Text style={{ color, fontSize: 10, fontWeight: "600" }}>{label}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}

export default function TabsLayout() {
  return <Tabs tabBar={(props) => <Dock {...props} />} screenOptions={{ headerShown: false }}>
    <Tabs.Screen name="index" />
    <Tabs.Screen name="workouts" />
    <Tabs.Screen name="measurements" />
    <Tabs.Screen name="more" />
  </Tabs>;
}
