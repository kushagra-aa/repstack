const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = process.cwd();
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  if (request === "@/db/client") request = path.join(root, "tests/support/sqlite-client.cjs");
  else if (request.startsWith("@/")) request = path.join(root, "src", request.slice(2));
  return resolveFilename.call(this, request, ...args);
};
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  module._compile(output, filename);
};
const { sqlite } = require("./support/sqlite-client.cjs");
const { importPortableData, exportPortableData } = require("../src/features/vault/services/vault.repository.ts");
const { parsePortableData } = require("../src/features/vault/services/portable.schema.ts");
for (const file of ["0000_wealthy_vance_astro.sql", "0001_slippery_fat_cobra.sql",
  "0002_curved_supreme_intelligence.sql", "0003_tough_boomer.sql"]) {
  sqlite.exec(fs.readFileSync(path.join(root, "drizzle", file), "utf8"));
}

const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const time = "2026-01-05T12:00:00.000Z";
const fixture = () => ({
  format: "repstack", version: 1, exportedAt: time,
  exercises: [{ id: uuid(1), name: "Bench", muscle: "Chest", equipment: "Barbell", trackingType: "weight_reps", catalogueVersion: 1 }],
  workouts: [{ id: uuid(2), name: "Workout", startedAt: time, endedAt: time, createdAt: time, updatedAt: time,
    entries: [{ id: uuid(3), exerciseId: uuid(1), createdAt: time, updatedAt: time,
      sets: [{ id: uuid(4), weightKg: 60, reps: 10, completed: true, createdAt: time, updatedAt: time }] }] }],
  measurements: [{ id: uuid(5), type: "waist", value: 76.2, measuredAt: time, createdAt: time }],
  settings: { weightUnit: "lb", weeklyTarget: 4, prefill: false, haptics: false },
});

test("replace, export and merge preserve data without duplicates", () => {
  importPortableData(fixture(), "replace");
  const exported = exportPortableData();
  assert.equal(exported.workouts[0].entries[0].sets[0].weightKg, 60);
  assert.ok(Math.abs(exported.measurements[0].value - 76.2) < 1e-9);
  assert.equal(exported.settings.weightUnit, "lb");
  const modified = fixture();
  modified.workouts[0].name = "Incoming";
  const counts = importPortableData(modified, "merge");
  assert.equal(counts.addedWorkouts, 0);
  assert.equal(counts.addedMeasurements, 0);
  assert.equal(exportPortableData().workouts[0].name, "Workout");
  importPortableData(exported, "replace");
  assert.equal(exportPortableData().workouts.length, 1);
});

test("invalid references and active replacement leave data intact", () => {
  const invalid = fixture();
  invalid.workouts[0].entries[0].exerciseId = uuid(99);
  assert.throws(() => parsePortableData(invalid));
  sqlite.prepare("INSERT INTO workouts (id,name,status,started_at,created_at,updated_at) VALUES (?,?, 'active',1,1,1)").run(uuid(6), "Active");
  assert.throws(() => importPortableData(fixture(), "replace"), /active workout/);
  assert.equal(exportPortableData().workouts.length, 1);
  sqlite.prepare("DELETE FROM workouts WHERE id = ?").run(uuid(6));
});

test("a child ID collision rolls back the whole merge", () => {
  const conflict = fixture();
  conflict.workouts[0].id = uuid(7);
  assert.throws(() => importPortableData(conflict, "merge"));
  assert.equal(exportPortableData().workouts.length, 1);
});
