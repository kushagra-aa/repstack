import { Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-xl font-bold text-bg">RepStack 💪</Text>
      <Text className="text-xl font-bold text-surface">RepStack 💪</Text>
      <Text className="text-xl font-bold text-primary">RepStack 💪</Text>
      <Text className="text-xl font-bold text-accent">RepStack 💪</Text>
      <Text className="text-xl font-bold text-secondary">RepStack 💪</Text>
      <Text className="text-xl font-bold text-text bg-surface">
        RepStack 💪
      </Text>
      <Text className="text-xl font-bold text-muted bg-surface">
        RepStack 💪
      </Text>
      <Text className="text-xl font-bold text-border">RepStack 💪</Text>
      <Text>Weekend POC</Text>
    </View>
  );
}
