import { Text, View } from "react-native";
import Svg, { Circle, Line, Polyline } from "react-native-svg";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";



import { chartCoordinates, type ChartPoint } from "../services/chart.metrics";

export function ProgressionChart({ points, unit, itemLabel = "sessions" }: { points: ChartPoint[]; unit: string; itemLabel?: string }) {
  const { colors, ui } = useWorkoutUI();
  const width = 280;
  const height = 120;
  const inset = 8;
  const coordinates = chartCoordinates(points, width - inset * 2, height - inset * 2);
  if (!points.length) return <Text style={ui.subtitle}>No data in this range.</Text>;
  const line = coordinates.points.map((point) => `${point.x + inset},${point.y + inset}`).join(" ");
  return <View accessible accessibilityLabel={`Trend in ${unit}, ${points.length} ${itemLabel}. Latest ${Number(points[points.length - 1].value.toFixed(2))}.`}
    style={{ gap: 6 }}>
    <Text style={ui.subtitle}>Range · 0–{Number(coordinates.max.toFixed(2)).toLocaleString()} {unit}</Text>
    <Svg width="100%" height={160} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      {[0, 0.5, 1].map((fraction) => <Line key={fraction} x1={inset} x2={width - inset}
        y1={inset + fraction * (height - inset * 2)} y2={inset + fraction * (height - inset * 2)}
        stroke={colors.border} strokeWidth={1} />)}
      {points.length > 1 && <Polyline points={line} fill="none" stroke={colors.accent} strokeWidth={2.5} />}
      {coordinates.points.map((point, index) => <Circle key={index} cx={point.x + inset} cy={point.y + inset} r={3.5} fill={colors.accent} />)}
    </Svg>
    <View style={[ui.row, { justifyContent: "space-between" }]}>
      <Text style={ui.subtitle}>{new Date(points[0].time).toLocaleDateString()}</Text>
      {points.length > 1 && <Text style={ui.subtitle}>{new Date(points[points.length - 1].time).toLocaleDateString()}</Text>}
    </View>
  </View>;
}
