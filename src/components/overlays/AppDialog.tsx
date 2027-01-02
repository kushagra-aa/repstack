import { createContext, useContext, useState, type ReactNode } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useThemeColors, useThemedStyles } from "@/theme/ThemeProvider";
import { useModalAnimation } from "@/features/settings/components/MotionPreferencesProvider";

type Button = { text: string; style?: "cancel" | "destructive" | "default"; onPress?: () => void };
type ShowDialog = (title: string, message: string, buttons?: Button[]) => void;
const Context = createContext<ShowDialog | null>(null);
export function useAppDialog() {
  const show = useContext(Context);
  if (!show) throw new Error("Dialog provider missing.");
  return show;
}
export function AppDialogProvider({ children }: { children: ReactNode }) {
  const styles = useThemedStyles(baseStyles);
  const { colors } = useThemeColors();
  const modalAnimation = useModalAnimation("fade");
  const [dialog, setDialog] = useState<{ title: string; message: string; buttons: Button[] } | null>(null);
  const show: ShowDialog = (title, message, buttons) => setDialog({ title, message, buttons: buttons ?? [{ text: "OK" }] });
  return <Context.Provider value={show}>{children}
    <Modal transparent visible={!!dialog} animationType={modalAnimation} onRequestClose={() => setDialog(null)}>
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <Text style={styles.title}>{dialog?.title}</Text>
          <Text style={styles.message}>{dialog?.message}</Text>
          <View style={styles.actions}>{dialog?.buttons.map((button, i) =>
            <Pressable key={i} accessibilityRole="button" style={[styles.button, button.style === "destructive" && styles.danger,
              (!button.style || button.style === "default") && styles.primary]}
              onPress={() => { setDialog(null); button.onPress?.(); }}>
              <Text style={[styles.label, button.style === "cancel" && { color: colors.text }]}>{button.text}</Text>
            </Pressable>)}</View>
        </View>
      </View>
    </Modal>
  </Context.Provider>;
}
const baseStyles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#0009" },
  card: { backgroundColor: "#161616", borderColor: "#303034", borderWidth: 1, borderRadius: 20, padding: 20, gap: 14 },
  title: { color: "#F8F8F8", fontSize: 22, fontWeight: "700" },
  message: { color: "#C4BEC8", fontSize: 16 },
  actions: { flexDirection: "row", justifyContent: "flex-end", flexWrap: "wrap", gap: 8 },
  button: { minHeight: 48, paddingHorizontal: 16, borderRadius: 10, justifyContent: "center", backgroundColor: "#292929" },
  primary: { backgroundColor: "#7E22CE" }, danger: { backgroundColor: "#942D36" },
  label: { color: "#FFF", fontWeight: "700" },
});
