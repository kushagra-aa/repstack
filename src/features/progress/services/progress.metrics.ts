export type ProgressSet = {
  workoutId: string; startedAt: number; endedAt: number; exerciseId: string; exerciseName: string;
  weightKg: number; reps: number;
};

export function weekStart(timestamp: number) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (date.getDay() + 6) % 7);
  return date.getTime();
}

function shiftWeek(timestamp: number, weeks: number) {
  const date = new Date(timestamp);
  date.setDate(date.getDate() + weeks * 7);
  return date.getTime();
}

export function consistency(rows: ProgressSet[], target: number, now: number) {
  const workouts = new Map(rows.map((row) => [row.workoutId, row.startedAt]));
  const counts = new Map<number, number>();
  for (const time of workouts.values()) {
    const week = weekStart(time);
    counts.set(week, (counts.get(week) ?? 0) + 1);
  }
  const currentWeek = weekStart(now);
  const qualified = [...counts.keys()].filter((week) => week <= currentWeek && (counts.get(week) ?? 0) >= target).sort((a, b) => a - b);
  let longest = 0;
  let run = 0;
  let previous: number | null = null;
  for (const week of qualified) {
    run = previous !== null && shiftWeek(previous, 1) === week ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = week;
  }
  let current = 0;
  let cursor = (counts.get(currentWeek) ?? 0) >= target ? currentWeek : shiftWeek(currentWeek, -1);
  while ((counts.get(cursor) ?? 0) >= target) { current++; cursor = shiftWeek(cursor, -1); }
  return { weeklyCount: counts.get(currentWeek) ?? 0, current, longest };
}

export function personalRecords(rows: ProgressSet[]) {
  const best = new Map<string, ProgressSet>();
  const events: ProgressSet[] = [];
  const ordered = [...rows].sort((a, b) => a.endedAt - b.endedAt || a.workoutId.localeCompare(b.workoutId));
  // Compare each workout's best set once to avoid multiple PRs in one session.
  const sessions = new Map<string, Map<string, ProgressSet>>();
  for (const row of ordered) {
    let session = sessions.get(row.workoutId);
    if (!session) { session = new Map(); sessions.set(row.workoutId, session); }
    const previous = session.get(row.exerciseId);
    if (!previous || row.weightKg > previous.weightKg || (row.weightKg === previous.weightKg && row.reps > previous.reps)) {
      session.set(row.exerciseId, row);
    }
  }
  for (const session of sessions.values()) {
    for (const row of session.values()) {
      const previous = best.get(row.exerciseId);
      if (!previous || row.weightKg > previous.weightKg) {
        best.set(row.exerciseId, row);
        events.push(row);
      } else if (row.weightKg === previous.weightKg && row.reps > previous.reps) best.set(row.exerciseId, row);
    }
  }
  return { records: [...best.values()].sort((a, b) => a.exerciseName.localeCompare(b.exerciseName)),
    latest: events.length ? events[events.length - 1] : null };
}
