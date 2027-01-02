import { Stack, DarkTheme, ThemeProvider } from "expo-router";
import { View } from "lucide-react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useEffect, useState } from "react";

import { MotionPreferencesProvider, useReducedMotion } from "@/features/settings/components/MotionPreferencesProvider";
import { Text } from "@/components/ui/Text";
import { AppDialogProvider } from "@/components/overlays/AppDialog";
import { seedExercises } from "@/features/workouts/repositories/workout.repository";
import useDrizzleMigrations from "@/hooks/useDrizzleMigrations";
import "../global.css";

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#0D0D0D",
    card: "#0D0D0D",
    border: "#2E2E30",
    text: "#F8F8F8",
    primary: "#9F67E9",
  },
};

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

  return <MotionPreferencesProvider><AppNavigation /></MotionPreferencesProvider>;
}

function AppNavigation() {
  const reducedMotion = useReducedMotion();
  return (
    <ThemeProvider value={navTheme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppDialogProvider><Stack
          screenOptions={{
            animation: reducedMotion ? "none" : "default",
            headerStyle: { backgroundColor: "#0D0D0D" },
            headerTintColor: "#F8F8F8",
            headerShadowVisible: false,
            headerShown: false,
          }}
        /></AppDialogProvider>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
