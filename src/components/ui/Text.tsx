import { Text as RNText } from "react-native";

export function Text({ children }: { children: React.ReactNode }) {
  return <RNText className="text-text text-[16px]">{children}</RNText>;
}
