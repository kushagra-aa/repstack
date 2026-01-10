import { Tabs } from "expo-router";
import { HouseIcon, RulerIcon } from "lucide-react-native";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{ title: "Home", tabBarIcon: () => <HouseIcon /> }}
      />
      <Tabs.Screen
        name="measurements"
        options={{ title: "Measurements", tabBarIcon: () => <RulerIcon /> }}
      />
    </Tabs>
  );
}
