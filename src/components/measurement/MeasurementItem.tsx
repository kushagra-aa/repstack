import { Pencil } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { getMeasurementLabel, isMeasurementType, MEASUREMENT_UNIT_MAP } from "@/constants/measurements";
import { type Measurement } from "@/db/models";


export default function MeasurementItem({ measurement, handleEditClick }: {
  measurement: Measurement; handleEditClick: (id: number) => void;
}) {
  const { colors, ui } = useWorkoutUI();
  const { value, measuredAt, type, id } = measurement;
  if (!isMeasurementType(type)) return null;
  const label = getMeasurementLabel(type);
  return <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${label}, ${value} ${MEASUREMENT_UNIT_MAP[type]}`}
    onPress={() => handleEditClick(id)} style={ui.card}>
    <View style={ui.row}>
      <Text style={[ui.text, { flex: 1, fontWeight: "600" }]}>{label}</Text>
      <Pencil size={16} color={colors.muted} />
    </View>
    <Text style={ui.title}>{value} {MEASUREMENT_UNIT_MAP[type]}</Text>
    <Text style={ui.subtitle}>{measuredAt.toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</Text>
  </Pressable>;
}
