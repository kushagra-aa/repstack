import { useRouter } from "expo-router";
import { ChevronRight, CloudOff, LockKeyhole, ShieldCheck, Smartphone, UserRoundX } from "lucide-react-native";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Action, useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { useThemeMode } from "@/theme/ThemeProvider";

const guarantees = [
  {
    title: "Stored on Your Device",
    description: "Workouts, measurements and custom exercises are stored in the app’s local database.",
    icon: Smartphone,
  },
  {
    title: "No Account Required",
    description: "Use RepStack without signing up or providing an email address.",
    icon: UserRoundX,
  },
  {
    title: "Offline Core",
    description: "Workout logging, timers, reports and local backup creation work without internet access.",
    icon: CloudOff,
  },
];

export function PrivacySecurityScreen() {
  const { ui, colors } = useWorkoutUI();
  const router = useRouter();
  const isDark = useThemeMode() === "dark";
  const cyan = isDark ? "#22D3EE" : "#087B8C";
  const green = isDark ? "#10B981" : "#087A58";
  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Action title="Back" secondary onPress={() => router.back()} />
      <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>Privacy &amp; Security</Text>
    </View>
    <ScrollView contentContainerStyle={ui.content}>
      <View style={ui.card}>
        <View style={ui.row}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: cyan + "22", alignItems: "center", justifyContent: "center" }}>
            <ShieldCheck color={cyan} size={24} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[ui.text, { fontWeight: "700" }]}>Local-First Architecture</Text>
            <Text style={ui.subtitle}>Your training and body data is stored locally.</Text>
          </View>
        </View>
        {guarantees.map(({ title, description, icon: Icon }) => <View key={title}
          style={{ flexDirection: "row", gap: 10, padding: 12, borderRadius: 12, backgroundColor: colors.background }}>
          <Icon color={green} size={19} />
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[ui.text, { fontWeight: "600" }]}>{title}</Text>
            <Text style={ui.subtitle}>{description}</Text>
          </View>
        </View>)}
      </View>
      <View style={ui.card}>
        <Text style={[ui.text, { fontWeight: "700" }]}>Device backups</Text>
        <Text style={ui.subtitle}>Android system backup is enabled and may include app data depending on your device’s backup settings. Manage it in Android Settings.</Text>
        <Text style={ui.subtitle}>Files you export can be shared or saved outside RepStack. Their privacy depends on where you save them.</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Encrypted backups" onPress={() => router.push({
        pathname: "/vault", params: { action: "create", encrypted: "1" },
      })} style={[ui.card, ui.row, { minHeight: 76 }]}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.accent + "22", alignItems: "center", justifyContent: "center" }}>
          <LockKeyhole color={colors.accent} size={21} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={[ui.text, { fontWeight: "700" }]}>Encrypted Backups</Text>
          <Text style={ui.subtitle}>Protect exported .repstack files in Vault.</Text>
        </View>
        <ChevronRight color={colors.muted} size={20} />
      </Pressable>
    </ScrollView>
  </SafeAreaView>;
}
