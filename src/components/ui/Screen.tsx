import { View } from "react-native";

export function Screen({ children }: { children: React.ReactNode }) {
  return <View className="flex-1 bg-bg px-4 pt-4">{children}</View>;
}
