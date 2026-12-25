const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const source = fs.readFileSync("src/features/workouts/services/workout.metrics.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const metrics = {};
new Function("exports", compiled)(metrics);

test("totals include only completed sets with values", () => {
  const totals = metrics.workoutTotals(1000, 62000, [
    { completed: true, weightKg: 60.5, reps: 10 },
    { completed: true, weightKg: 20, reps: 5 },
    { completed: false, weightKg: 100, reps: 12 },
    { completed: true, weightKg: null, reps: 3 },
  ]);
  assert.deepEqual(totals, { durationSeconds: 61, sets: 2, reps: 15, volume: 705 });
});

test("duration handles empty and reversed times", () => {
  assert.equal(metrics.workoutTotals(2000, null, []).durationSeconds, 0);
  assert.equal(metrics.workoutTotals(2000, 1000, []).durationSeconds, 0);
  assert.equal(metrics.formatDuration(3661), "1:01:01");
  assert.equal(metrics.formatDuration(61), "01:01");
});
