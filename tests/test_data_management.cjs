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
const { manageLocalData, getDataManagementSummary } = require("../src/features/vault/services/data-management.service.ts");
const { getPreferences, savePreferences, subscribePreferences } = require("../src/features/settings/services/settings.service.ts");
const { defaultPreferences } = require("../src/features/settings/services/preferences.ts");
const { readStarterCatalogue } = require("../src/features/exercises/catalogue/index.ts");
for (const file of ["0000_wealthy_vance_astro.sql", "0001_slippery_fat_cobra.sql",
  "0002_curved_supreme_intelligence.sql", "0003_tough_boomer.sql", "0004_short_brother_voodoo.sql",
  "0005_flashy_frog_thor.sql", "0006_natural_doomsday.sql", "0007_even_ravenous.sql", "0008_conscious_famine.sql",
  "0009_lumpy_morph.sql", "0010_flippant_gravity.sql", "0011_jittery_shard.sql", "0012_windy_blade.sql", "0013_numerous_network.sql", "0014_pink_payback.sql"]) {
  sqlite.exec(fs.readFileSync(path.join(root, "drizzle", file), "utf8"));
}

function seed() {
  sqlite.exec(`
    DELETE FROM rest_timers;
    DELETE FROM sets;
    DELETE FROM workout_exercises;
    DELETE FROM workouts;
    DELETE FROM measurements;
    DELETE FROM measurement_sessions;
    DELETE FROM custom_measurement_types;
    DELETE FROM exercises;
    DELETE FROM settings;
    INSERT INTO exercises (id,name,muscle,equipment,tracking_type,catalogue_version,is_custom,favorite,hidden)
      VALUES ('builtin','Bench','Chest','Barbell','weight_reps',1,0,1,1),
             ('custom','Custom','Chest','Barbell','weight_reps',1,1,1,0);
    INSERT INTO workouts (id,name,status,started_at,ended_at,created_at,updated_at)
      VALUES ('w','Workout','completed',1,2,1,2);
    INSERT INTO workout_exercises (id,workout_id,exercise_id,position,created_at,updated_at)
      VALUES ('e','w','custom',0,1,1);
    INSERT INTO sets (id,workout_exercise_id,position,weight_kg,reps,completed,created_at,updated_at)
      VALUES ('s','e',0,60,10,1,1,1);
    INSERT INTO rest_timers (workout_id,duration_seconds,remaining_ms) VALUES ('w',90,90000);
    INSERT INTO custom_measurement_types (id,name,name_key,unit,unit_locked,created_at,updated_at)
      VALUES ('metric','Metric','metric','count',1,1,1);
    INSERT INTO measurement_sessions (id,measured_at,created_at,updated_at) VALUES ('session',1,1,1);
    INSERT INTO measurements (portable_id,session_id,custom_type_id,type,value,measured_at,created_at)
      VALUES ('measurement','session','metric','custom',3,1,1);
  `);
  savePreferences({ ...defaultPreferences, weightUnit: "lb", theme: "light" });
}
const total = (table) => sqlite.prepare(`SELECT count(*) AS n FROM ${table}`).get().n;

test("settings reset preserves records and notifies after commit", () => {
  seed();
  let notifications = 0;
  const unsubscribe = subscribePreferences(() => {
    notifications++;
    assert.deepEqual(getPreferences(), defaultPreferences);
  });
  manageLocalData("reset-settings");
  unsubscribe();
  assert.equal(notifications, 1);
  assert.equal(total("workouts"), 1);
  assert.equal(total("measurements"), 1);
  assert.equal(total("exercises"), 2);
});

test("workout deletion preserves measurements, definitions and settings", () => {
  seed();
  manageLocalData("delete-workouts");
  for (const table of ["workouts", "workout_exercises", "sets", "rest_timers"]) assert.equal(total(table), 0);
  assert.equal(total("measurements"), 1);
  assert.equal(total("custom_measurement_types"), 1);
  assert.equal(total("exercises"), 2);
  assert.equal(getPreferences().weightUnit, "lb");
});

test("measurement deletion preserves workouts and locked custom definitions", () => {
  seed();
  manageLocalData("delete-measurements");
  assert.equal(total("measurements"), 0);
  assert.equal(total("measurement_sessions"), 0);
  assert.equal(total("workouts"), 1);
  assert.equal(total("sets"), 1);
  assert.equal(sqlite.prepare("SELECT unit_locked FROM custom_measurement_types").get().unit_locked, 1);
});

test("factory reset requires exact confirmation and restores the bundled catalogue", () => {
  seed();
  assert.deepEqual(getDataManagementSummary(), { active: false, workouts: 1, measurements: 1, sessions: 1, customTypes: 1, customExercises: 1 });
  assert.throws(() => manageLocalData("factory-reset", "reset"), /Type RESET/);
  assert.equal(total("workouts"), 1);
  manageLocalData("factory-reset", "RESET");
  for (const table of ["workouts", "sets", "workout_exercises", "rest_timers", "measurements", "measurement_sessions", "custom_measurement_types", "settings"]) assert.equal(total(table), 0);
  assert.equal(total("exercises"), readStarterCatalogue().exercises.length);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM exercises WHERE is_custom OR favorite OR hidden").get().n, 0);
  assert.deepEqual(getPreferences(), defaultPreferences);
});

test("all operations are blocked while a workout is active", () => {
  seed();
  sqlite.exec("UPDATE workouts SET status = 'active'");
  for (const action of ["reset-settings", "delete-workouts", "delete-measurements", "factory-reset"]) {
    assert.throws(() => manageLocalData(action, "RESET"), /active workout/);
  }
  assert.equal(total("sets"), 1);
  assert.equal(total("measurements"), 1);
  assert.equal(getPreferences().weightUnit, "lb");
});

test("factory reset rolls back every deletion on failure", () => {
  seed();
  sqlite.exec("CREATE TRIGGER prevent_measurement_delete BEFORE DELETE ON measurements BEGIN SELECT RAISE(ABORT, 'test failure'); END");
  let notifications = 0;
  const unsubscribe = subscribePreferences(() => notifications++);
  assert.throws(() => manageLocalData("factory-reset", "RESET"), /test failure/);
  unsubscribe();
  sqlite.exec("DROP TRIGGER prevent_measurement_delete");
  assert.equal(notifications, 0);
  for (const table of ["workouts", "sets", "workout_exercises", "rest_timers", "measurements", "measurement_sessions", "custom_measurement_types"]) assert.equal(total(table), 1);
  assert.equal(getPreferences().weightUnit, "lb");
});
