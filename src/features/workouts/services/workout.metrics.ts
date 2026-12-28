export function workoutTotals(
  startedAt: number, endedAt: number | null,
  sets: { completed: boolean; weightKg: number | null; reps: number | null; parentSetId?: string | null }[],
) {
  const completed = sets.filter((set) => set.completed && set.weightKg !== null && set.reps !== null);
  return {
    durationSeconds: Math.max(0, Math.floor(((endedAt ?? startedAt) - startedAt) / 1000)),
    sets: completed.filter((set) => !set.parentSetId).length,
    reps: completed.reduce((total, set) => total + (set.reps ?? 0), 0),
    volume: completed.reduce((total, set) => total + (set.weightKg ?? 0) * (set.reps ?? 0), 0),
  };
}

export function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = Math.floor(seconds % 60);
  return (hours ? `${hours}:` : "") + `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export function formatVolume(volume: number) {
  return Number(volume.toFixed(3)).toLocaleString();
}
