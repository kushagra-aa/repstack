import { View } from "react-native";

export function Card({ children }: { children: React.ReactNode }) {
  return (
    <View className="bg-surface rounded-md p-4 border border-border">
      {children}
    </View>
  );
}
