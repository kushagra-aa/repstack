import { useCallback, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWorkoutUI } from "@/features/workouts/components/WorkoutUI";
import { MeasurementFilterPicker } from "@/components/measurement/MeasurementFilterPicker";
import { getMeasurementLabel, isMeasurementType, MEASUREMENT_UNIT_MAP, type MeasurementFilter } from "@/constants/measurements";
import { type CustomMeasurementType, type Measurement } from "@/db/models";
import { Action, ErrorMessage } from "@/features/workouts/components/WorkoutUI";
import { getCustomMeasurementTypes } from "@/services/custom-measurement-types.service";
import { getMeasurements } from "@/services/measurements.service";

import { ProgressionChart } from "../components/ProgressionChart";
import { ReportingDateFilter } from "../components/ReportingDateFilter";
import { bodyMeasurementReport, formatBodyChange, formatBodyValue } from "../services/body-report.metrics";
import { resolveFilter, type ReportingFilter } from "../services/reporting.metrics";

export function BodyReportScreen() {
  const { ui } = useWorkoutUI();
  const router = useRouter();
  const [rows, setRows] = useState<Measurement[]>([]);
  const [customTypes, setCustomTypes] = useState<CustomMeasurementType[]>([]);
  const [type, setType] = useState<MeasurementFilter>("weight");
  const [filter, setFilter] = useState<ReportingFilter>({ preset: "all" });
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    try {
      setRows(getMeasurements());
      setCustomTypes(getCustomMeasurementTypes());
      setError(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load body report."); }
  }, []);
  useFocusEffect(load);
  const custom = type.startsWith("custom:") ? customTypes.find((item) => item.id === type.slice(7)) : null;
  const name = isMeasurementType(type) ? getMeasurementLabel(type) : custom?.name ?? "Unknown type";
  const unit = isMeasurementType(type) ? MEASUREMENT_UNIT_MAP[type] : custom?.unit ?? "";
  const report = bodyMeasurementReport(rows, type, resolveFilter(filter));
  const history = [...report.history].reverse();
  const points = report.history.map((row) => ({ time: row.measuredAt.getTime(), value: row.value }));

  return <SafeAreaView style={ui.screen}>
    <View style={ui.header}>
      <Text style={[ui.title, { flex: 1 }]}>Body progress</Text>
      <Action title="Back" secondary onPress={() => router.back()} />
    </View>
    <ErrorMessage message={error} />
    {error ? <View style={ui.content}><Action title="Retry" secondary onPress={load} /></View> :
      <FlatList data={history} keyExtractor={(item) => String(item.id)} contentContainerStyle={ui.content}
        ListHeaderComponent={<View style={{ gap: 16 }}>
          <MeasurementFilterPicker value={type} customTypes={customTypes} single onChange={(next) => { if (next) setType(next); }} />
          <ReportingDateFilter value={filter} onChange={setFilter} />
          <View style={ui.card}>
            <Text style={ui.title}>{name}</Text>
            {!report.first || !report.latest ? <Text style={ui.subtitle}>No measurements in this range.</Text> : <>
              <Text style={ui.text}>First · {formatBodyValue(report.first.value)} {unit}</Text>
              <Text style={ui.text}>Latest · {formatBodyValue(report.latest.value)} {unit}</Text>
              <Text style={ui.text}>Change · {report.change === null ? "—" : `${formatBodyChange(report.change)} ${unit}`}</Text>
              {report.change === null && <Text style={ui.subtitle}>A second measurement is needed to calculate change.</Text>}
              <ProgressionChart points={points} unit={unit} itemLabel="measurements" />
            </>}
          </View>
          {!!history.length && <Text style={ui.title}>Measurement history</Text>}
        </View>}
        renderItem={({ item }) => <View style={ui.card}>
          <Text style={ui.text}>{formatBodyValue(item.value)} {unit}</Text>
          <Text style={ui.subtitle}>{item.measuredAt.toLocaleDateString()}</Text>
        </View>} />}
  </SafeAreaView>;
}
