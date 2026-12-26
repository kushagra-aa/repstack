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
