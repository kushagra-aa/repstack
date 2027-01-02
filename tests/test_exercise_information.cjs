const { test } = require("node:test");
const assert = require("node:assert/strict");
const { URL } = require("node:url");
const catalogue = require("../src/features/exercises/catalogue/starter.json");
const information = require("../src/features/exercises/catalogue/information.json");

test("bundled exercise information references existing stable catalogue IDs", () => {
  const ids = new Set(catalogue.exercises.map((exercise) => exercise.id));
  assert.ok(Object.keys(information).length > 0);
  for (const [id, entry] of Object.entries(information)) {
    assert.ok(ids.has(id), `Unknown exercise ${id}`);
    assert.ok(entry.sourceName && entry.authors.length && entry.metadataAuthor);
    assert.match(entry.sourceUrl, /^https:\/\/wger\.de\/api\/v2\/exerciseinfo\/\d+\/$/);
    for (const url of [entry.licenseUrl, entry.metadataLicenseUrl]) {
      assert.equal(new URL(url).hostname, "creativecommons.org");
    }
    assert.ok(entry.primaryMuscles.length && entry.notes.length);
    assert.ok(entry.notes.every((note) => typeof note === "string" && note.trim().length > 0));
  }
});

test("unmatched exercises do not receive unrelated information", () => {
  for (const name of ["Seated Leg Curl", "Cable Kickback"]) {
    const exercise = catalogue.exercises.find((item) => item.name === name);
    assert.ok(exercise);
    assert.equal(information[exercise.id], undefined);
  }
});

test("the bundled data passes the application's runtime schema", () => {
  const fs = require("node:fs");
  const ts = require("typescript");
  const source = fs.readFileSync(require.resolve("../src/features/exercises/catalogue/information.ts"), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  const exportsObject = {};
  const localRequire = (name) => name === "./information.json" ? information : require(name);
  new Function("require", "exports", compiled)(localRequire, exportsObject);
  for (const id of Object.keys(information)) assert.ok(exportsObject.getExerciseInformation(id));
});
