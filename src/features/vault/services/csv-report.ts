import { MEASUREMENT_LABELS, MEASUREMENT_UNIT_MAP } from "../../../constants/measurements";
import type { DateRange } from "../../progress/services/reporting.metrics";
import type { PortableData } from "./portable.schema";

export const csvDatasets = ["workouts", "measurements", "exercises", "metrics"] as const;
export type CsvDataset = (typeof csvDatasets)[number];
export type CsvCell = string | number | boolean | null;
export type CsvReport = { headers: string[]; rows: CsvCell[][] };

export function hasDateFilter(dataset: CsvDataset) {
  return dataset === "workouts" || dataset === "measurements";
}

export function buildCsvReport(data: PortableData, dataset: CsvDataset, range?: DateRange): CsvReport {
  const includes = (instant: string) => !range ||
    (Date.parse(instant) >= range.start && Date.parse(instant) < range.endExclusive);
  if (dataset === "workouts") {
    const exercises = new Map(data.exercises.map((exercise) => [exercise.id, exercise]));
    return {
      headers: ["workout_id", "workout", "started_at_utc", "ended_at_utc", "exercise_id", "exercise",
        "set_id", "set_number", "parent_set_id", "weight_kg", "reps"],
      rows: data.workouts.filter((workout) => includes(workout.startedAt)).flatMap((workout) =>
        workout.entries.flatMap((entry) => entry.sets.flatMap((set, index) => set.completed ? [[
          workout.id, workout.name, workout.startedAt, workout.endedAt, entry.exerciseId,
          exercises.get(entry.exerciseId)?.name ?? "", set.id, index + 1, set.parentSetId, set.weightKg, set.reps,
        ]] : []))),
    };
  }
  if (dataset === "measurements") {
    const types = new Map(data.customTypes.map((type) => [type.id, type]));
    const sessions = new Map(data.sessions.map((session) => [session.id, session]));
    return {
      headers: ["measurement_id", "session_id", "measured_at_utc", "type", "custom_type_id", "value", "unit", "session_notes"],
      rows: data.measurements.filter((item) => includes(item.measuredAt)).map((item) => {
        const custom = item.customTypeId ? types.get(item.customTypeId) : undefined;
        const name = item.type === "custom" ? custom?.name ?? "Custom" : MEASUREMENT_LABELS[item.type];
        // Portable chest and waist values are already converted to centimetres.
        const unit = item.type === "custom" ? custom?.unit ?? "" :
          item.type === "chest" || item.type === "waist" ? "cm" : MEASUREMENT_UNIT_MAP[item.type];
        return [item.id, item.sessionId, item.measuredAt, name, item.customTypeId, item.value, unit,
          item.sessionId ? sessions.get(item.sessionId)?.notes ?? null : null];
      }),
    };
  }
  if (dataset === "exercises") return {
    headers: ["exercise_id", "name", "muscle", "equipment", "tracking_type", "favorite", "hidden"],
    rows: data.exercises.filter((exercise) => exercise.isCustom).map((exercise) =>
      [exercise.id, exercise.name, exercise.muscle, exercise.equipment, exercise.trackingType, exercise.favorite, exercise.hidden]),
  };
  return {
    headers: ["metric_id", "name", "unit", "archived", "unit_locked", "created_at_utc", "updated_at_utc"],
    rows: data.customTypes.map((type) => [type.id, type.name, type.unit, type.archived, type.unitLocked, type.createdAt, type.updatedAt]),
  };
}

// Prefix potentially executable spreadsheet text before quoting. Numeric cells stay numeric.
export function serializeCsv(report: CsvReport) {
  function cell(value: CsvCell) {
    if (value === null) return "";
    if (typeof value === "number") {
      if (!Number.isFinite(value)) throw new Error("CSV contains an invalid number.");
      return String(value);
    }
    if (typeof value === "boolean") return String(value);
    let start = 0;
    while (start < value.length && (value.charCodeAt(start) <= 32 || /\s/u.test(value[start]))) start++;
    const safe = /^[=+\-@＝＋－＠]/u.test(value.slice(start)) || /^[\t\r\n]/.test(value) ? "'" + value : value;
    return '"' + safe.replace(/"/g, '""') + '"';
  }
  return "\uFEFF" + [report.headers, ...report.rows].map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
