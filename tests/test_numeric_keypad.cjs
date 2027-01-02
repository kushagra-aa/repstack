const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const filename = require.resolve("../src/features/workouts/services/numeric-keypad.ts");
const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleExports = {};
new Function("exports", compiled)(moduleExports);
const { applyNumericKey, stepNumericWeight, validNumericDraft } = moduleExports;

test("keypad replaces selected values, edits and validates decimals", () => {
  assert.equal(applyNumericKey("weight", "42.5", "7", true), "7");
  assert.equal(applyNumericKey("weight", "", ".", false), "0.");
  assert.equal(applyNumericKey("weight", "42.5", ".", false), "42.5");
  assert.equal(applyNumericKey("weight", "42.5", "backspace", false), "42.");
  assert.equal(applyNumericKey("reps", "12", ".", false), "12");
  assert.equal(applyNumericKey("reps", "12", "backspace", true), "");
  assert.equal(validNumericDraft("weight", "1.2345"), false);
  assert.equal(validNumericDraft("reps", "1.5"), false);
});

test("weight shortcuts preserve decimal precision and limits", () => {
  assert.equal(stepNumericWeight("42.5", 2.5), "45");
  assert.equal(stepNumericWeight("12,125", 5), "17.125");
  assert.equal(stepNumericWeight("99999999", 5), "99999999");
});
