const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  module._compile(output, filename);
};
const { buildCsvReport, serializeCsv, hasDateFilter } = require("../src/features/vault/services/csv-report.ts");
const { localDayRange } = require("../src/features/progress/services/reporting.metrics.ts");

const date = "2027-01-02T12:00:00.000Z";
const fixture = () => ({
  exercises: [{ id: "e1", name: "Press", isCustom: false },
    { id: "e2", name: "Custom row", muscle: "Back", equipment: "Cable", trackingType: "weight_reps", isCustom: true, favorite: true, hidden: false }],
  workouts: [{ id: "w1", name: "Training", startedAt: date, endedAt: date, entries: [{ exerciseId: "e1", sets: [
    { id: "s1", parentSetId: null, completed: true, weightKg: 60, reps: 8 },
    { id: "s2", parentSetId: "s1", completed: true, weightKg: 40, reps: 5 },
    { id: "s3", completed: false, weightKg: null, reps: null },
  ] }] }],
  measurements: [
    { id: "m1", sessionId: "session", measuredAt: date, type: "waist", value: 76.2, customTypeId: null },
    { id: "m2", sessionId: null, measuredAt: date, type: "custom", value: 4, customTypeId: "metric" },
  ],
  sessions: [{ id: "session", notes: 'Note, "quoted"' }],
  customTypes: [{ id: "metric", name: "Steps", unit: "count", archived: false, unitLocked: true, createdAt: date, updatedAt: date }],
});

test("workout CSV includes completed sets and drops with canonical weights", () => {
  const report = buildCsvReport(fixture(), "workouts");
  assert.equal(report.rows.length, 2);
  assert.deepEqual(report.rows[1], ["w1", "Training", date, date, "e1", "Press", "s2", 2, "s1", 40, 5]);
  assert.ok(report.headers.includes("weight_kg"));
});

test("measurement CSV uses portable units and resolves custom types and notes", () => {
  const report = buildCsvReport(fixture(), "measurements");
  assert.deepEqual(report.rows[0], ["m1", "session", date, "Waist", null, 76.2, "cm", 'Note, "quoted"']);
  assert.deepEqual(report.rows[1], ["m2", null, date, "Steps", "metric", 4, "count", null]);
});

test("date filters use inclusive start and exclusive end; definitions remain all-time", () => {
  const time = Date.parse(date);
  assert.equal(buildCsvReport(fixture(), "workouts", { start: time, endExclusive: time + 1 }).rows.length, 2);
  assert.equal(buildCsvReport(fixture(), "measurements", { start: time - 1, endExclusive: time }).rows.length, 0);
  assert.equal(buildCsvReport(fixture(), "exercises", { start: time + 1, endExclusive: time + 2 }).rows.length, 1);
  assert.equal(buildCsvReport(fixture(), "metrics").rows.length, 1);
  assert.equal(hasDateFilter("metrics"), false);
  const day = new Date(2027, 0, 2, 12);
  const range = localDayRange(day, day);
  assert.equal(range.start, new Date(2027, 0, 2).getTime());
  assert.equal(range.endExclusive, new Date(2027, 0, 3).getTime());
  assert.throws(() => localDayRange(new Date(2027, 0, 3), day));
});

test("CSV quotes text, protects spreadsheet formulas, and preserves numeric cells", () => {
  const csv = serializeCsv({ headers: ["name", "value"], rows: [
    ['=HYPERLINK("x","y")', 12.5], ["  +SUM(A1)", -2], ['a,"b"\nnext', null], ["\tunsafe", true],
  ] });
  assert.ok(csv.startsWith('\uFEFF"name","value"\r\n'));
  assert.ok(csv.includes('"\'=HYPERLINK(""x"",""y"")",12.5'));
  assert.ok(csv.includes('"\'  +SUM(A1)",-2'));
  assert.ok(csv.includes('"a,""b""\nnext",'));
  assert.ok(csv.includes('"\'\tunsafe",true'));
  assert.throws(() => serializeCsv({ headers: ["value"], rows: [[NaN]] }));
});
