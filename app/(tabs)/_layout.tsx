import { Tabs } from "expo-router";
import { HouseIcon, RulerIcon } from "lucide-react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarStyle: {
          backgroundColor: "#0D0D0D",
          borderTopColor: "#2E2E30",
        },
        tabBarActiveTintColor: "#9F67E9",
        tabBarInactiveTintColor: "#A1A1A1",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <HouseIcon color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="measurements"
        options={{
          title: "Measurements",
          tabBarIcon: ({ color, size }) => (
            <RulerIcon color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
