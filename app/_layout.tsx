import { DarkTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { View } from "lucide-react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { Text } from "@/components/ui/Text";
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

  return (
    <ThemeProvider value={navTheme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: "#0D0D0D" },
            headerTintColor: "#F8F8F8",
            headerShadowVisible: false,
            headerShown: false,
          }}
        />
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
