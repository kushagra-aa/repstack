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

test("drops add reps and volume without adding a completed set", () => {
  const totals = metrics.workoutTotals(0, 1000, [
    { id: "parent", completed: true, weightKg: 60, reps: 10 },
    { parentSetId: "parent", completed: true, weightKg: 40, reps: 8 },
    { parentSetId: "parent", completed: false, weightKg: 30, reps: 5 },
  ]);
  assert.deepEqual(totals, { durationSeconds: 1, sets: 1, reps: 18, volume: 920 });
});
