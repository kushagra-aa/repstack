import { Stack, DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "lucide-react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useEffect, useState } from "react";

import { MotionPreferencesProvider, useReducedMotion } from "@/features/settings/components/MotionPreferencesProvider";
import { Text } from "@/components/ui/Text";
import { AppDialogProvider } from "@/components/overlays/AppDialog";
import { seedExercises } from "@/features/workouts/repositories/workout.repository";
import { ReminderProvider } from "@/features/reminders/components/ReminderProvider";
import { ThemePreferencesProvider, useThemeColors } from "@/theme/ThemeProvider";
import useDrizzleMigrations from "@/hooks/useDrizzleMigrations";
import "../global.css";

export default function RootLayout() {
  const { error, success } = useDrizzleMigrations();

  if (error) {
    return (
      <View>
        <Text>Migration error: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View>
        <Text>Migration is in progress...</Text>
      </View>
    );
  }

  return <InitializedApp />;
}

function InitializedApp() {
  const [ready, setReady] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);
  useEffect(() => {
    try {
      seedExercises();
      setReady(true);
    } catch (cause) {
      setSeedError(cause instanceof Error ? cause.message : "Could not initialize exercises.");
    }
  }, []);
  if (seedError) return <Text>Catalogue initialization failed: {seedError}</Text>;
  if (!ready) return <Text>Loading exercises...</Text>;

  return <ThemePreferencesProvider><MotionPreferencesProvider><ReminderProvider><AppNavigation /></ReminderProvider></MotionPreferencesProvider></ThemePreferencesProvider>;
}

function AppNavigation() {
  const reducedMotion = useReducedMotion();
  const { mode, colors } = useThemeColors();
  const baseTheme = mode === "light" ? DefaultTheme : DarkTheme;
  const navTheme = { ...baseTheme, colors: { ...baseTheme.colors, background: colors.background,
    card: colors.surface, border: colors.border, text: colors.text, primary: colors.accent } };
  return (
    <ThemeProvider value={navTheme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style={mode === "light" ? "dark" : "light"} />
        <AppDialogProvider><Stack
          screenOptions={{
            animation: reducedMotion ? "none" : "default",
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerShadowVisible: false,
            headerShown: false,
          }}
        /></AppDialogProvider>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
