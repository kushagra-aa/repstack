import { Text as RNText } from "react-native";

import { useThemeColors } from "@/theme/ThemeProvider";

export function Text({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { colors } = useThemeColors();
  return <RNText className={className} style={{ color: colors.text, fontSize: 16 }}>{children}</RNText>;
}
