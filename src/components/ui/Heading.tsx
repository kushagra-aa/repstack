import { Text } from "react-native";

export function Heading({ children }: { children: React.ReactNode }) {
  return (
    <Text className="text-text text-[20px] font-semibold">{children}</Text>
  );
}
