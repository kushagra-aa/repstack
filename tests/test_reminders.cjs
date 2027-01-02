const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const filename = require.resolve("../src/features/reminders/services/reminder-plan.ts");
const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const exportsObject = {};
new Function("exports", compiled)(exportsObject);
const { reminderPlan, reminderPrefix } = exportsObject;

test("weekly reminder plans convert selected days and local time to Expo weekdays", () => {
  assert.deepEqual(reminderPlan(42, 1080), [
    { id: reminderPrefix + "1", weekday: 2, hour: 18, minute: 0 },
    { id: reminderPrefix + "3", weekday: 4, hour: 18, minute: 0 },
    { id: reminderPrefix + "5", weekday: 6, hour: 18, minute: 0 },
  ]);
  assert.deepEqual(reminderPlan(65, 1439).map(({ weekday, hour, minute }) => [weekday, hour, minute]),
    [[1, 23, 59], [7, 23, 59]]);
});
