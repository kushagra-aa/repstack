export type ReportingSet = {
  workoutId: string; workoutName: string; startedAt: number; endedAt: number;
  exerciseId: string; exerciseName: string; setId: string; parentSetId: string | null;
  weightKg: number; reps: number;
};

export type DateRange = { start: number; endExclusive: number };
export type DatePreset = "all" | "7d" | "30d" | "90d" | "year";
export type ReportingFilter = { preset: DatePreset } | { preset: "custom"; first: number; last: number };

export function resolveFilter(filter: ReportingFilter, now = new Date()): DateRange | undefined {
  return filter.preset === "custom" ? localDayRange(new Date(filter.first), new Date(filter.last)) : presetRange(filter.preset, now);
}

export function presetRange(preset: DatePreset, now: Date): DateRange | undefined {
  if (preset === "all") return undefined;
  const first = preset === "year" ? new Date(now.getFullYear(), 0, 1) :
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - (Number.parseInt(preset, 10) - 1));
  return localDayRange(first, now);
}

export function inRange(time: number, range: DateRange) {
  return time >= range.start && time < range.endExclusive;
}

// Calendar boundaries use local dates, including across daylight-saving changes.
export function localDayRange(first: Date, last: Date): DateRange {
  const start = new Date(first.getFullYear(), first.getMonth(), first.getDate());
  const end = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
    throw new Error("End date must be on or after start date.");
  }
  return { start: start.getTime(), endExclusive: end.getTime() };
}

export function workoutReports(rows: ReportingSet[]) {
  const workouts = new Map<string, {
    id: string; name: string; startedAt: number; endedAt: number;
    durationSeconds: number; sets: number; reps: number; volumeKg: number;
  }>();
  for (const row of rows) {
    let workout = workouts.get(row.workoutId);
    if (!workout) {
      workout = { id: row.workoutId, name: row.workoutName, startedAt: row.startedAt, endedAt: row.endedAt,
        durationSeconds: Math.max(0, Math.floor((row.endedAt - row.startedAt) / 1000)), sets: 0, reps: 0, volumeKg: 0 };
      workouts.set(row.workoutId, workout);
    }
    if (!row.parentSetId) workout.sets++;
    workout.reps += row.reps;
    workout.volumeKg += row.weightKg * row.reps;
  }
  return [...workouts.values()].sort((a, b) => a.startedAt - b.startedAt || a.id.localeCompare(b.id));
}

export function workoutSummary(rows: ReportingSet[]) {
  const reports = workoutReports(rows);
  return reports.reduce((total, workout) => ({
    workouts: total.workouts + 1,
    durationSeconds: total.durationSeconds + workout.durationSeconds,
    sets: total.sets + workout.sets,
    reps: total.reps + workout.reps,
    volumeKg: total.volumeKg + workout.volumeKg,
  }), { workouts: 0, durationSeconds: 0, sets: 0, reps: 0, volumeKg: 0 });
}

export type Period = "week" | "month";

function periodStart(time: number, period: Period) {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  if (period === "week") date.setDate(date.getDate() - (date.getDay() + 6) % 7);
  else date.setDate(1);
  return date;
}

function nextPeriod(date: Date, period: Period) {
  const next = new Date(date);
  if (period === "week") next.setDate(next.getDate() + 7);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

export function consistencyPeriods(rows: ReportingSet[], period: Period, target: number, range?: DateRange, now = Date.now()) {
  const workouts = workoutReports(rows).filter((workout) => !range || inRange(workout.startedAt, range));
  if (!workouts.length && !range) return [];
  const start = range?.start ?? periodStart(Math.min(workouts[0].startedAt, now), period).getTime();
  const end = range?.endExclusive ?? nextPeriod(periodStart(Math.max(now, workouts[workouts.length - 1].startedAt), period), period).getTime();
  if (end <= start) return [];
  const counts = new Map<number, number>();
  for (const workout of workouts) {
    const key = periodStart(workout.startedAt, period).getTime();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const result: { start: number; endExclusive: number; workouts: number; partial: boolean; targetMet: boolean | null }[] = [];
  for (let cursor = periodStart(start, period); cursor.getTime() < end; cursor = nextPeriod(cursor, period)) {
    const next = nextPeriod(cursor, period).getTime();
    const partial = cursor.getTime() < start || next > end;
    const count = counts.get(cursor.getTime()) ?? 0;
    result.push({ start: cursor.getTime(), endExclusive: next, workouts: count, partial,
      targetMet: period === "week" && !partial ? count >= target : null });
  }
  return result.reverse();
}

export function exerciseReports(rows: ReportingSet[]) {
  const sessions = new Map<string, {
    workoutId: string; startedAt: number; endedAt: number; exerciseId: string; exerciseName: string;
    maxWeightKg: number; maxWeightReps: number; maxReps: number; volumeKg: number; sets: number;
  }>();
  for (const row of rows) {
    const key = `${row.workoutId}:${row.exerciseId}`;
    let session = sessions.get(key);
    if (!session) {
      session = { workoutId: row.workoutId, startedAt: row.startedAt, endedAt: row.endedAt,
        exerciseId: row.exerciseId, exerciseName: row.exerciseName, maxWeightKg: 0, maxWeightReps: 0, maxReps: 0, volumeKg: 0, sets: 0 };
      sessions.set(key, session);
    }
    if (row.weightKg > session.maxWeightKg || (row.weightKg === session.maxWeightKg && row.reps > session.maxWeightReps)) {
      session.maxWeightKg = row.weightKg;
      session.maxWeightReps = row.reps;
    }
    session.maxReps = Math.max(session.maxReps, row.reps);
    session.volumeKg += row.weightKg * row.reps;
    if (!row.parentSetId) session.sets++;
  }
  return [...sessions.values()].sort((a, b) => a.endedAt - b.endedAt ||
    a.workoutId.localeCompare(b.workoutId) || a.exerciseId.localeCompare(b.exerciseId));
}

// Calculate against all prior sessions before applying a display date range.
export function recordHistory(rows: ReportingSet[]) {
  const best = new Map<string, number>();
  return exerciseReports(rows).filter((session) => {
    const previous = best.get(session.exerciseId);
    if (previous !== undefined && session.maxWeightKg <= previous) return false;
    best.set(session.exerciseId, session.maxWeightKg);
    return true;
  });
}
