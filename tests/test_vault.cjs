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
const { saveExercise, getExercise, setExercisePreference } = require("../src/features/exercises/exercise.repository.ts");
const workoutRepository = require("../src/features/workouts/repositories/workout.repository.ts");
const { saveHistory } = require("../src/features/workouts/services/workout.service.ts");
const { getWorkoutDetail } = require("../src/features/workouts/repositories/history.repository.ts");
const rest = require("../src/features/workouts/repositories/rest-timer.repository.ts");
const { getReportingSets } = require("../src/features/progress/services/reporting.repository.ts");
const { moveItem, moveSetGroup, moveDrop } = require("../src/features/workouts/services/drop-sets.ts");
for (const file of ["0000_wealthy_vance_astro.sql", "0001_slippery_fat_cobra.sql",
  "0002_curved_supreme_intelligence.sql", "0003_tough_boomer.sql", "0004_short_brother_voodoo.sql",
  "0005_flashy_frog_thor.sql", "0006_natural_doomsday.sql", "0007_even_ravenous.sql", "0008_conscious_famine.sql",
  "0009_lumpy_morph.sql", "0010_flippant_gravity.sql", "0011_jittery_shard.sql", "0012_windy_blade.sql", "0013_numerous_network.sql", "0014_pink_payback.sql"]) {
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

test("custom exercises and preferences survive v2 round trips and preserve v1 import", () => {
  importPortableData(fixture(), "replace");
  const id = saveExercise({ name: "  Cable press  ", muscle: "Chest", equipment: "Cable" });
  assert.equal(getExercise(id).isCustom, true);
  assert.throws(() => saveExercise({ name: "Cable press", muscle: "Chest", equipment: "Cable" }), /already exists/);
  assert.throws(() => saveExercise({ name: "Bench", muscle: "Chest", equipment: "Barbell" }, uuid(1)), /Only custom/);
  saveExercise({ name: "Cable chest press", muscle: "Chest", equipment: "Cable" }, id);
  setExercisePreference(id, "favorite", true);
  setExercisePreference(uuid(1), "hidden", true);
  const exported = exportPortableData();
  assert.equal(exported.version, 10);
  importPortableData(exported, "replace");
  assert.equal(getExercise(id).name, "Cable chest press");
  assert.equal(getExercise(id).favorite, true);
  assert.equal(getExercise(uuid(1)).hidden, true);
  importPortableData(fixture(), "replace");
  assert.equal(getExercise(id), null);
  assert.equal(getExercise(uuid(1)).hidden, false);
});

test("merge keeps local exercise preferences", () => {
  importPortableData(fixture(), "replace");
  setExercisePreference(uuid(1), "favorite", true);
  const incoming = exportPortableData();
  incoming.exercises[0].favorite = false;
  importPortableData(incoming, "merge");
  assert.equal(getExercise(uuid(1)).favorite, true);
});

test("supersets link, unlink and survive Vault round trips", () => {
  importPortableData(fixture(), "replace");
  const other = saveExercise({ name: "Row", muscle: "Back", equipment: "Cable" });
  const workout = workoutRepository.startWorkout();
  workoutRepository.addExercise(workout, uuid(1));
  workoutRepository.addExercise(workout, other);
  const [first, second] = workoutRepository.getActiveWorkout().entries;
  workoutRepository.linkSuperset(workout, first.id, second.id);
  assert.ok(workoutRepository.getActiveWorkout().entries[0].supersetId);
  assert.throws(() => workoutRepository.linkSuperset(workout, first.id, second.id), /unpaired/);
  workoutRepository.unlinkSuperset(workout, first.id);
  assert.equal(workoutRepository.getActiveWorkout().entries[1].supersetId, null);
  workoutRepository.linkSuperset(workout, first.id, second.id);
  workoutRepository.removeExercise(workout, second.id);
  assert.equal(workoutRepository.getActiveWorkout().entries[0].supersetId, null);
  workoutRepository.finishWorkout(workout, true);

  const data = exportPortableData();
  const entry = data.workouts[0].entries[0];
  entry.supersetId = uuid(80);
  data.workouts[0].entries.push({ ...entry, id: uuid(81), exerciseId: other,
    sets: entry.sets.map((set) => ({ ...set, id: uuid(82) })) });
  importPortableData(data, "replace");
  assert.equal(exportPortableData().workouts[0].entries[1].supersetId, uuid(80));
  data.workouts[0].entries.pop();
  assert.throws(() => parsePortableData(data), /superset/);
});

test("drop sets require a completed parent, cascade and survive Vault round trips", () => {
  importPortableData(fixture(), "replace");
  const workout = workoutRepository.startWorkout();
  workoutRepository.addExercise(workout, uuid(1));
  const entry = workoutRepository.getActiveWorkout().entries[0];
  const parent = entry.sets[0].id;
  workoutRepository.addDropSet(workout, entry.id, parent);
  let sets = workoutRepository.getActiveWorkout().entries[0].sets;
  const child = sets.find((set) => set.parentSetId === parent).id;
  assert.throws(() => workoutRepository.updateSet(workout, entry.id, child,
    { weightKg: 40, reps: 8, completed: true }), /parent/);
  workoutRepository.updateSet(workout, entry.id, parent, { weightKg: 60, reps: 10, completed: true });
  workoutRepository.updateSet(workout, entry.id, child, { weightKg: 40, reps: 8, completed: true });
  workoutRepository.updateSet(workout, entry.id, parent, { weightKg: 60, reps: 10, completed: false });
  sets = workoutRepository.getActiveWorkout().entries[0].sets;
  assert.equal(sets.find((set) => set.id === child).completed, false);
  workoutRepository.updateSet(workout, entry.id, parent, { weightKg: 60, reps: 10, completed: true });
  workoutRepository.updateSet(workout, entry.id, child, { weightKg: 40, reps: 8, completed: true });
  workoutRepository.finishWorkout(workout, false);
  const exported = exportPortableData();
  importPortableData(exported, "replace");
  const imported = exportPortableData().workouts.find((item) => item.id === workout).entries[0].sets;
  assert.equal(imported.find((set) => set.id === child).parentSetId, parent);
  const invalid = JSON.parse(JSON.stringify(exported));
  invalid.workouts.find((item) => item.id === workout).entries[0].sets.find((set) => set.id === child).parentSetId = uuid(999);
  assert.throws(() => parsePortableData(invalid), /drop set/);
  sqlite.prepare("DELETE FROM sets WHERE id = ?").run(parent);
  assert.equal(sqlite.prepare("SELECT id FROM sets WHERE id = ?").get(child), undefined);
});

test("history edits resolve new parent and drop identifiers atomically", () => {
  importPortableData(fixture(), "replace");
  const detail = getWorkoutDetail(uuid(2));
  const entry = detail.entries[0];
  const draft = { name: detail.name, startedAt: detail.startedAt, endedAt: detail.endedAt,
    entries: [{ id: entry.id, exerciseId: entry.exerciseId, name: entry.exercise.name,
      sets: [...entry.sets, { id: "new-parent", weightKg: 50, reps: 8, completed: true },
        { id: "new-drop", parentSetId: "new-parent", weightKg: 30, reps: 6, completed: true }] }] };
  saveHistory(uuid(2), draft);
  const sets = getWorkoutDetail(uuid(2)).entries[0].sets;
  assert.equal(sets[2].parentSetId, sets[1].id);
  draft.entries[0].sets[2].parentSetId = "missing";
  assert.throws(() => saveHistory(uuid(2), draft), /drop/);
  assert.equal(getWorkoutDetail(uuid(2)).entries[0].sets.length, 3);
});

test("rest timer persists pause and resume and clears on workout finish", () => {
  importPortableData(fixture(), "replace");
  const workout = workoutRepository.startWorkout();
  rest.startRest(workout, 90);
  const running = rest.getRestTimer(workout);
  assert.ok(running.endsAt > Date.now());
  assert.equal(rest.remainingRestMs(running, running.endsAt + 1), 0);
  rest.toggleRest(workout);
  const paused = rest.getRestTimer(workout);
  assert.equal(paused.endsAt, null);
  assert.ok(paused.remainingMs > 0);
  rest.toggleRest(workout);
  assert.ok(rest.getRestTimer(workout).endsAt);
  workoutRepository.finishWorkout(workout, true);
  assert.equal(rest.getRestTimer(workout), null);
  assert.throws(() => rest.startRest(workout, 90), /active/);
});

test("reordering keeps drops attached and persists historical order", () => {
  importPortableData(fixture(), "replace");
  const detail = getWorkoutDetail(uuid(2));
  const entry = detail.entries[0];
  const sets = [...entry.sets,
    { id: "drop-a", parentSetId: entry.sets[0].id, weightKg: 40, reps: 8, completed: true },
    { id: "drop-b", parentSetId: entry.sets[0].id, weightKg: 30, reps: 6, completed: true },
    { id: "parent-b", weightKg: 50, reps: 8, completed: true }];
  const reordered = moveSetGroup(moveDrop(sets, entry.sets[0].id, 0, 1), 0, 1);
  assert.deepEqual(reordered.map((set) => set.id), ["parent-b", uuid(4), "drop-b", "drop-a"]);
  assert.deepEqual(moveItem(["a", "b"], 0, -1), ["a", "b"]);
  saveHistory(uuid(2), { name: detail.name, startedAt: detail.startedAt, endedAt: detail.endedAt,
    entries: [{ id: entry.id, exerciseId: entry.exerciseId, name: entry.exercise.name, sets: reordered }] });
  const saved = getWorkoutDetail(uuid(2)).entries[0].sets;
  assert.equal(saved[1].id, uuid(4));
  assert.equal(saved[2].weightKg, 30);
  assert.equal(saved[2].parentSetId, uuid(4));
});

test("reporting queries exclude active and deleted workouts and respect date ranges", () => {
  importPortableData(fixture(), "replace");
  const rows = getReportingSets();
  assert.equal(rows.length, 1);
  assert.equal(getReportingSets({ start: rows[0].startedAt + 1, endExclusive: rows[0].startedAt + 1000 }).length, 0);
  const active = workoutRepository.startWorkout();
  workoutRepository.addExercise(active, uuid(1));
  assert.equal(getReportingSets().length, 1);
  sqlite.prepare("UPDATE workouts SET deleted_at = 1 WHERE id = ?").run(uuid(2));
  assert.equal(getReportingSets().length, 0);
  workoutRepository.finishWorkout(active, true);
});

test("numeric input preference round trips and older Vault settings default to system", () => {
  const old = fixture();
  old.version = 5;
  old.sessions = [];
  old.customTypes = [];
  old.exercises = old.exercises.map((exercise) => ({ ...exercise, isCustom: false, favorite: false, hidden: false }));
  old.measurements = old.measurements.map((item) => ({ ...item, sessionId: null, customTypeId: null }));
  assert.equal(parsePortableData(old).settings.numericInput, "system");
  const current = { ...parsePortableData(old), settings: { ...parsePortableData(old).settings, numericInput: "custom" } };
  importPortableData(current, "replace");
  assert.equal(exportPortableData().settings.numericInput, "custom");
  importPortableData(old, "merge");
  assert.equal(exportPortableData().settings.numericInput, "custom");
  assert.throws(() => parsePortableData({ ...current, settings: { ...current.settings, numericInput: "invalid" } }));
});

test("reduced motion preference round trips and older exports default to off", () => {
  const old = { ...exportPortableData(), version: 6 };
  delete old.settings.reducedMotion;
  assert.equal(parsePortableData(old).settings.reducedMotion, false);
  const current = { ...parsePortableData(old), settings: { ...parsePortableData(old).settings, reducedMotion: true } };
  importPortableData(current, "replace");
  assert.equal(exportPortableData().settings.reducedMotion, true);
  importPortableData(old, "merge");
  assert.equal(exportPortableData().settings.reducedMotion, true);
  assert.throws(() => parsePortableData({ ...current, settings: { ...current.settings, reducedMotion: "yes" } }));
});

test("handedness round trips and older Vault files default to right", () => {
  const old = { ...exportPortableData(), version: 7 };
  delete old.settings.handedness;
  assert.equal(parsePortableData(old).settings.handedness, "right");
  const current = { ...parsePortableData(old), settings: { ...parsePortableData(old).settings, handedness: "left" } };
  importPortableData(current, "replace");
  assert.equal(exportPortableData().settings.handedness, "left");
  importPortableData(old, "merge");
  assert.equal(exportPortableData().settings.handedness, "left");
  assert.throws(() => parsePortableData({ ...current, settings: { ...current.settings, handedness: "both" } }));
});

test("theme preference round trips and older Vault files default to dark", () => {
  const old = { ...exportPortableData(), version: 8 };
  delete old.settings.theme;
  assert.equal(parsePortableData(old).settings.theme, "dark");
  const current = { ...parsePortableData(old), settings: { ...parsePortableData(old).settings, theme: "system" } };
  importPortableData(current, "replace");
  assert.equal(exportPortableData().settings.theme, "system");
  importPortableData(old, "merge");
  assert.equal(exportPortableData().settings.theme, "system");
  assert.throws(() => parsePortableData({ ...current, settings: { ...current.settings, theme: "other" } }));
});

test("reminders round trip and legacy Vault files default to disabled", () => {
  const old = { ...exportPortableData(), version: 9 };
  delete old.settings.remindersEnabled;
  delete old.settings.reminderDays;
  delete old.settings.reminderMinutes;
  assert.equal(parsePortableData(old).settings.remindersEnabled, false);
  const current = { ...parsePortableData(old), settings: { ...parsePortableData(old).settings,
    remindersEnabled: true, reminderDays: 10, reminderMinutes: 450 } };
  importPortableData(current, "replace");
  assert.equal(exportPortableData().settings.reminderDays, 10);
  assert.equal(exportPortableData().settings.remindersEnabled, true);
  assert.throws(() => parsePortableData({ ...current, settings: { ...current.settings, reminderDays: 0 } }));
});
