import { DarkTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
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
  return (
    <ThemeProvider value={navTheme}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#0D0D0D" },
          headerTintColor: "#F8F8F8",
          headerShadowVisible: false,
          headerShown: false,
        }}
      />
    </ThemeProvider>
  );
}
