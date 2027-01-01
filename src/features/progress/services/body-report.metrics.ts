import { measurementKey, type MeasurementFilter } from "@/constants/measurements";

import { inRange, type DateRange } from "./reporting.metrics";

type BodyMeasurement = {
  id: number; type: string; customTypeId: string | null; value: number; measuredAt: Date;
};

export function bodyMeasurementReport(rows: BodyMeasurement[], type: MeasurementFilter, range?: DateRange) {
  const history = rows.filter((row) => measurementKey(row) === type &&
    (!range || inRange(row.measuredAt.getTime(), range)))
    .sort((a, b) => a.measuredAt.getTime() - b.measuredAt.getTime() || a.id - b.id);
  const first = history[0] ?? null;
  const latest = history[history.length - 1] ?? null;
  return {
    history,
    first,
    latest,
    change: history.length > 1 && first && latest ? latest.value - first.value : null,
  };
}

export function formatBodyValue(value: number) {
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function formatBodyChange(value: number) {
  const rounded = Math.round(value * 100) / 100;
  return `${rounded > 0 ? "+" : ""}${formatBodyValue(rounded === 0 ? 0 : rounded)}`;
}
