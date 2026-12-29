const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const source = fs.readFileSync("src/features/progress/services/progress.metrics.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const metrics = {};
new Function("exports", compiled)(metrics);
const row = (id, date, weightKg = 50, reps = 10) => ({
  workoutId: id, startedAt: date.getTime(), endedAt: date.getTime() + 60000,
  exerciseId: "bench", exerciseName: "Bench", weightKg, reps,
});
const day = (date) => new Date(2026, 0, date, 12);

test("weekly targets count distinct workouts and retain the prior streak during an unfinished week", () => {
  const rows = [row("a", day(5)), row("a", day(5)), row("b", day(6)),
    row("c", day(12)), row("d", day(13)), row("e", day(19))];
  assert.deepEqual(metrics.consistency(rows, 2, day(20).getTime()), { weeklyCount: 1, current: 2, longest: 2 });
  assert.deepEqual(metrics.consistency(rows, 2, day(28).getTime()), { weeklyCount: 0, current: 0, longest: 2 });
});

test("records recalculate from supplied completed sets after edits or deletion", () => {
  const rows = [row("a", day(5), 50), row("b", day(6), 60), row("b", day(6), 55), row("c", day(7), 60, 12)];
  assert.equal(metrics.personalRecords(rows).records[0].reps, 12);
  assert.equal(metrics.personalRecords(rows).latest.workoutId, "b");
  assert.equal(metrics.personalRecords(rows.filter((r) => r.workoutId !== "b" && r.workoutId !== "c")).records[0].weightKg, 50);
  assert.equal(metrics.personalRecords([]).latest, null);
});

const reportingSource = fs.readFileSync("src/features/progress/services/reporting.metrics.ts", "utf8");
const reportingCompiled = ts.transpileModule(reportingSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const reporting = {};
new Function("exports", reportingCompiled)(reporting);

test("reporting counts parent sets and includes drops in volume and reps", () => {
  const base = { workoutId: "a", workoutName: "Day A", startedAt: 1000, endedAt: 61000,
    exerciseId: "bench", exerciseName: "Bench" };
  const rows = [
    { ...base, setId: "s", parentSetId: null, weightKg: 60, reps: 10 },
    { ...base, setId: "d", parentSetId: "s", weightKg: 40, reps: 8 },
    { ...base, exerciseId: "row", exerciseName: "Row", setId: "r", parentSetId: null, weightKg: 50, reps: 5 },
  ];
  assert.deepEqual(reporting.workoutReports(rows)[0], { id: "a", name: "Day A", startedAt: 1000,
    endedAt: 61000, durationSeconds: 60, sets: 2, reps: 23, volumeKg: 1170 });
  assert.equal(reporting.exerciseReports(rows).find((s) => s.exerciseId === "bench").volumeKg, 920);
  assert.deepEqual(reporting.workoutSummary(rows), { workouts: 1, durationSeconds: 60, sets: 2, reps: 23, volumeKg: 1170 });
  assert.deepEqual(reporting.workoutSummary([]), { workouts: 0, durationSeconds: 0, sets: 0, reps: 0, volumeKg: 0 });
});

test("record history uses prior sessions and ignores equal weights", () => {
  const rows = [row("a", day(5), 50), row("b", day(6), 60), row("c", day(7), 60, 15), row("d", day(8), 55)];
  assert.deepEqual(reporting.recordHistory(rows).map((r) => r.workoutId), ["a", "b"]);
  assert.deepEqual(reporting.recordHistory(rows.filter((r) => r.workoutId !== "b")).map((r) => r.workoutId), ["a", "c"]);
  const sameSession = [row("a", day(5), 60, 8), row("a", day(5), 50, 15), row("a", day(5), 60, 10)];
  assert.equal(reporting.recordHistory(sameSession)[0].maxWeightReps, 10);
});

test("local date ranges include the last day and exclude the next midnight", () => {
  const range = reporting.localDayRange(day(5), day(7));
  assert.equal(reporting.inRange(day(7).getTime(), range), true);
  assert.equal(reporting.inRange(new Date(2026, 0, 8).getTime(), range), false);
  assert.throws(() => reporting.localDayRange(day(8), day(5)));
  assert.throws(() => reporting.localDayRange(new Date(NaN), day(5)));
});

test("presets use inclusive local calendar days and the current calendar year", () => {
  const now = new Date(2026, 0, 5, 15);
  assert.equal(reporting.presetRange("all", now), undefined);
  assert.deepEqual(reporting.presetRange("7d", now), {
    start: new Date(2025, 11, 30).getTime(), endExclusive: new Date(2026, 0, 6).getTime(),
  });
  assert.equal(reporting.presetRange("year", now).start, new Date(2026, 0, 1).getTime());
  assert.deepEqual(reporting.resolveFilter({ preset: "custom", first: day(2).getTime(), last: day(4).getTime() }),
    reporting.localDayRange(day(2), day(4)));
});

const chartSource = fs.readFileSync("src/features/progress/services/chart.metrics.ts", "utf8");
const chartCompiled = ts.transpileModule(chartSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const chart = {};
new Function("exports", chartCompiled)(chart);

test("chart coordinates handle empty, zero, single and repeated dates", () => {
  assert.deepEqual(chart.chartCoordinates([], 100, 50), { max: 0, points: [] });
  assert.deepEqual(chart.chartCoordinates([{ time: 1, value: 0 }], 100, 50),
    { max: 0, points: [{ x: 50, y: 50 }] });
  assert.deepEqual(chart.chartCoordinates([{ time: 1, value: 10 }, { time: 1, value: 5 }], 100, 50),
    { max: 10, points: [{ x: 0, y: 0 }, { x: 100, y: 25 }] });
  assert.deepEqual(chart.chartCoordinates([{ time: 1, value: 5 }, { time: 3, value: 10 }], 100, 50).points,
    [{ x: 0, y: 25 }, { x: 100, y: 0 }]);
});

test("consistency periods include gaps, deduplicate workouts and mark partial weeks", () => {
  const rows = [row("a", day(5)), row("a", day(5)), row("b", day(6)), row("c", day(19))];
  const range = reporting.localDayRange(day(5), day(20));
  const weeks = reporting.consistencyPeriods(rows, "week", 2, range);
  assert.deepEqual(weeks.map((week) => [week.workouts, week.partial, week.targetMet]),
    [[1, true, null], [0, false, false], [2, false, true]]);
  const months = reporting.consistencyPeriods(rows, "month", 2, range);
  assert.equal(months.length, 1);
  assert.equal(months[0].workouts, 3);
  assert.equal(months[0].targetMet, null);
  assert.deepEqual(reporting.consistencyPeriods([], "week", 2), []);
});

const calendarSource = fs.readFileSync("src/features/progress/services/calendar.metrics.ts", "utf8");
const calendarCompiled = ts.transpileModule(calendarSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const calendar = {};
new Function("exports", calendarCompiled)(calendar);

test("calendar months use local dates, Monday offsets and year boundaries", () => {
  const february = calendar.calendarMonth(new Date(2024, 1, 15));
  assert.equal(february.offset, 3);
  assert.equal(february.days.length, 29);
  assert.equal(calendar.localDateKey(february.days[28]), "2024-2-29");
  assert.equal(calendar.localDateKey(calendar.shiftMonth(new Date(2026, 11, 31), 1).getTime()), "2027-1-1");
  assert.equal(calendar.localDateKey(calendar.shiftMonth(new Date(2026, 0, 31), -1).getTime()), "2025-12-1");
});
