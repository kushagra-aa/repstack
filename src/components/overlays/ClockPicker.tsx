import { useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";

import { useThemedStyles } from "@/theme/ThemeProvider";
import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";

export function ClockPicker({ value, onChange }: { value: Date; onChange: (date: Date) => void }) {
  const { color } = useWorkoutUI();
  const s = useThemedStyles(baseS);
  const [part, setPart] = useState<"hour" | "minute">("hour");
  const { width } = useWindowDimensions();
  const size = Math.min(260, Math.max(160, width - 96));
  const center = size / 2;
  const radius = center - 24;
  const hour = value.getHours();
  const minute = value.getMinutes();
  const selected = part === "hour" ? hour % 12 : minute / 5;
  const angle = selected * Math.PI / 6 - Math.PI / 2;
  const x = center + radius * Math.cos(angle);
  const y = center + radius * Math.sin(angle);
  function update(h: number, m: number) {
    const next = new Date(value);
    next.setHours(h, m, 0, 0);
    onChange(next);
  }
  function selectAt(px: number, py: number, finish: boolean) {
    const fraction = ((Math.atan2(py - center, px - center) + Math.PI / 2) / (2 * Math.PI) + 1) % 1;
    if (part === "hour") {
      const h = Math.round(fraction * 12) % 12;
      update(h + (hour >= 12 ? 12 : 0), minute);
      if (finish) setPart("minute");
    } else update(hour, Math.round(fraction * 60) % 60);
  }
  function adjust(delta: number) {
    if (part === "hour") update((hour + delta + 24) % 24, minute);
    else update(hour, (minute + delta + 60) % 60);
  }
  return <View style={{ gap: 14, alignItems: "center" }}>
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Select hours" onPress={() => setPart("hour")}
        style={[s.digit, part === "hour" && s.active]}><Text style={s.number}>{String(hour % 12 || 12).padStart(2, "0")}</Text></Pressable>
      <Text style={s.number}>:</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Select minutes" onPress={() => setPart("minute")}
        style={[s.digit, part === "minute" && s.active]}><Text style={s.number}>{String(minute).padStart(2, "0")}</Text></Pressable>
      <View style={s.period}>
        {["AM", "PM"].map((p) => <Pressable key={p} accessibilityRole="button" accessibilityState={{ selected: (hour < 12) === (p === "AM") }}
          style={[s.periodButton, (hour < 12) === (p === "AM") && s.active]}
          onPress={() => update(hour % 12 + (p === "PM" ? 12 : 0), minute)}><Text style={s.periodText}>{p}</Text></Pressable>)}
      </View>
    </View>
    <Text style={s.caption}>{part === "hour" ? "Select hour" : "Select minute"}</Text>
    <View style={{ width: size, height: size, borderRadius: center, backgroundColor: color("#242126") }}
      accessible accessibilityLabel={part === "hour" ? "Hour dial" : "Minute dial"} accessibilityRole="adjustable"
      accessibilityValue={{ text: part === "hour" ? String(hour % 12 || 12) : String(minute) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => adjust(e.nativeEvent.actionName === "increment" ? 1 : -1)}
      onStartShouldSetResponder={() => true}
      onResponderMove={(e) => selectAt(e.nativeEvent.locationX, e.nativeEvent.locationY, false)}
      onResponderRelease={(e) => selectAt(e.nativeEvent.locationX, e.nativeEvent.locationY, true)}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size}>
          <Line x1={center} y1={center} x2={x} y2={y} stroke={color("#A855F7")} strokeWidth={2} />
          <Circle cx={center} cy={center} r={4} fill={color("#A855F7")} />
          <Circle cx={x} cy={y} r={18} fill="#7E22CE" />
        </Svg>
        {Array.from({ length: 12 }, (_, i) => {
          const a = i * Math.PI / 6 - Math.PI / 2;
          return <View key={i} style={{ position: "absolute", left: center + radius * Math.cos(a) - 18,
            top: center + radius * Math.sin(a) - 18, width: 36, height: 36, alignItems: "center", justifyContent: "center" }}>
            <Text style={[s.label, i === Math.round(selected) % 12 && { color: "#FFFFFF" }]}>{part === "hour" ? i || 12 : String(i * 5).padStart(2, "0")}</Text>
          </View>;
        })}
      </View>
    </View>
  </View>;
}
const baseS = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 4 },
  digit: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  active: { backgroundColor: "#572785" },
  number: { color: "#F8F8F8", fontSize: 32, fontWeight: "600" },
  period: { marginLeft: 10, borderRadius: 10, borderWidth: 1, borderColor: "#38343B" },
  periodButton: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  periodText: { color: "#F8F8F8", fontWeight: "600" },
  caption: { color: "#A9A2AE", fontSize: 13 },
  label: { color: "#F8F8F8", fontSize: 15, fontWeight: "600" },
});
