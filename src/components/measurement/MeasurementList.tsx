import { Pencil } from "lucide-react-native";
import { FlatList, Pressable, Text, View } from "react-native";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { getMeasurementLabel, MEASUREMENT_UNIT_MAP } from "@/constants/measurements";
import { type CustomMeasurementType, type Measurement, type MeasurementSession } from "@/db/models";


import MeasurementItem from "./MeasurementItem";

type Row = { kind: "measurement"; measurement: Measurement } |
  { kind: "session"; session: MeasurementSession; entries: Measurement[] };

export default function MeasurementList({ measurements, sessions, customTypes, handleEditClick, onEditSession }: {
  measurements: Measurement[]; sessions: MeasurementSession[]; customTypes: CustomMeasurementType[];
  handleEditClick: (id: number) => void; onEditSession: (id: string) => void;
}) {
  const { colors, ui } = useWorkoutUI();
  const sessionMap = new Map(sessions.map((session) => [session.id, session]));
  const customMap = new Map(customTypes.map((item) => [item.id, item]));
  const grouped = new Map<string, Extract<Row, { kind: "session" }>>();
  const rows: Row[] = [];
  for (const measurement of measurements) {
    const session = measurement.sessionId ? sessionMap.get(measurement.sessionId) : null;
    if (!session) { rows.push({ kind: "measurement", measurement }); continue; }
    let row = grouped.get(session.id);
    if (!row) {
      row = { kind: "session", session, entries: [] };
      grouped.set(session.id, row); rows.push(row);
    }
    row.entries.push(measurement);
  }
  return <FlatList data={rows} keyExtractor={(row) => row.kind === "session" ? row.session.id : String(row.measurement.id)}
    contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 24 }}
    renderItem={({ item }) => item.kind === "measurement"
      ? <MeasurementItem measurement={item.measurement} handleEditClick={handleEditClick} />
      : <Pressable accessibilityRole="button" accessibilityLabel={`Edit measurement session, ${item.session.measuredAt.toLocaleDateString()}`}
          onPress={() => onEditSession(item.session.id)} style={ui.card}>
          <View style={ui.row}>
            <Text style={[ui.text, { flex: 1, fontWeight: "600" }]}>Measurement session</Text>
            <Pencil size={16} color={colors.muted} />
          </View>
          {item.entries.map((entry) => {
            const custom = entry.customTypeId ? customMap.get(entry.customTypeId) : null;
            if (entry.type === "custom") return <Text key={entry.id} style={ui.text}>
              {custom?.name ?? "Unknown type"} · {entry.value} {custom?.unit ?? ""}
            </Text>;
            return <Text key={entry.id} style={ui.text}>
              {getMeasurementLabel(entry.type)} · {entry.value} {MEASUREMENT_UNIT_MAP[entry.type]}
            </Text>;
          })}
          {item.session.notes && <Text style={ui.subtitle} numberOfLines={2}>{item.session.notes}</Text>}
          <Text style={ui.subtitle}>{item.session.measuredAt.toLocaleDateString()}</Text>
        </Pressable>} />;
}
