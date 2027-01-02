import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

import { darkColors } from "@/theme/palette";
import { useThemeColors, useThemedStyles } from "@/theme/ThemeProvider";

export const colors = darkColors;

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 16 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderBottomWidth: 1, borderColor: colors.border },
  title: { color: colors.text, fontSize: 24, fontWeight: "700" },
  subtitle: { color: colors.muted, fontSize: 14 },
  text: { color: colors.text, fontSize: 16 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 14, gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  input: { color: colors.text, backgroundColor: "#121212", borderWidth: 1, borderColor: colors.border, borderRadius: 10, minHeight: 48, paddingHorizontal: 12, fontSize: 17 },
  error: { color: colors.danger, padding: 12 },
});

export function useWorkoutUI() {
  const theme = useThemeColors();
  const themedUi = useThemedStyles(ui);
  return { ...theme, ui: themedUi };
}

export function Action({ title, onPress, secondary = false, style, disabled = false, icon }: {
  title: string; onPress: () => void; icon?: ReactNode; secondary?: boolean; style?: ViewStyle; disabled?: boolean;
}) {
  const { colors } = useThemeColors();
  const themedStyles = useThemedStyles(styles);
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={[themedStyles.action, secondary && themedStyles.secondary, disabled && { opacity: 0.5 }, style]}>
    {icon && !secondary && isValidElement<{ color?: string }>(icon) ? cloneElement(icon as ReactElement<{ color?: string }>, { color: "#FFFFFF" }) : icon}<Text style={[themedStyles.label, { color: secondary ? colors.text : "#FFFFFF" }]}>{title}</Text>
  </Pressable>;
}

export function ErrorMessage({ message }: { message: string | null }) {
  const { ui } = useWorkoutUI();
  return message ? <View accessibilityRole="alert"><Text style={ui.error}>{message}</Text></View> : null;
}

const styles = StyleSheet.create({
  action: { minHeight: 48, borderRadius: 12, backgroundColor: "#7E22CE", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, paddingHorizontal: 16 },
  secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  label: { color: colors.text, fontWeight: "700", fontSize: 15 },
});
