import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { getMeasurementLabel, MEASUREMENT_GROUPS, type MeasurementType } from "@/constants/measurements";


export function MeasurementTypeSelector({ value, onChange }: {
  value: MeasurementType; onChange: (type: MeasurementType) => void;
}) {
  const { colors, ui, color } = useWorkoutUI();
  const [groupLabel, setGroupLabel] = useState(() => MEASUREMENT_GROUPS.find((group) => group.types.includes(value))?.label);
  const group = MEASUREMENT_GROUPS.find((item) => item.label === groupLabel) ?? MEASUREMENT_GROUPS[0];
  function chip(label: string, selected: boolean, onPress: () => void) {
    return <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
      style={{ minHeight: 48, paddingHorizontal: 14, justifyContent: "center", borderRadius: 12,
        borderWidth: 1, borderColor: selected ? colors.accent : colors.border,
        backgroundColor: selected ? color("#351650") : colors.surface }}>
      <Text style={[ui.text, { fontWeight: selected ? "700" : "500" }]}>{label}</Text>
    </Pressable>;
  }
  return <View style={{ gap: 8 }}>
    <Text style={ui.text}>Measurement type</Text>
    <View style={[ui.row, { flexWrap: "wrap" }]}>
      {MEASUREMENT_GROUPS.map((item) => chip(item.label, item.label === group.label, () => setGroupLabel(item.label)))}
    </View>
    <View style={[ui.row, { flexWrap: "wrap" }]}>
      {group.types.map((type) => chip(getMeasurementLabel(type), type === value, () => onChange(type)))}
    </View>
  </View>;
}
