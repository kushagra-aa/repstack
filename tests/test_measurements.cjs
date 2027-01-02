const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = process.cwd();
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  if (request === "@/db/client" || (request === "./client" && args[0]?.filename.endsWith("/src/db/ids.ts"))) {
    request = path.join(root, "tests/support/sqlite-client.cjs");
  }
  else if (request.startsWith("@/")) request = path.join(root, "src", request.slice(2));
  return resolveFilename.call(this, request, ...args);
};
require.extensions[".ts"] = (module, filename) => {
  const output = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  module._compile(output, filename);
};

const { sqlite } = require("./support/sqlite-client.cjs");
const service = require("../src/services/measurements.service.ts");
const sessions = require("../src/services/measurement-sessions.service.ts");
const custom = require("../src/services/custom-measurement-types.service.ts");
const vault = require("../src/features/vault/services/vault.repository.ts");
for (const file of fs.readdirSync("drizzle").filter((name) => name.endsWith(".sql")).sort()) {
  sqlite.exec(fs.readFileSync(path.join("drizzle", file), "utf8"));
}
const date = new Date("2026-01-05T12:00:00Z");

test("body reports filter and order individual types and calculate neutral changes", () => {
  const { bodyMeasurementReport, formatBodyChange } = require("../src/features/progress/services/body-report.metrics.ts");
  const row = (id, type, value, time, customTypeId = null) => ({ id, type, value, measuredAt: new Date(time), customTypeId });
  const rows = [row(3, "weight", 78, 3000), row(1, "weight", 80, 1000), row(2, "waist", 32, 2000),
    row(4, "custom", 7, 2000, "a"), row(5, "custom", 9, 3000, "b")];
  const report = bodyMeasurementReport(rows, "weight");
  assert.deepEqual(report.history.map((item) => item.id), [1, 3]);
  assert.equal(report.change, -2);
  assert.equal(bodyMeasurementReport(rows, "weight", { start: 1000, endExclusive: 3000 }).change, null);
  assert.equal(bodyMeasurementReport(rows, "custom:a").latest.value, 7);
  assert.equal(bodyMeasurementReport(rows, "custom:missing").first, null);
  assert.equal(formatBodyChange(2), "+2");
  assert.equal(formatBodyChange(-2), "-2");
  assert.equal(formatBodyChange(0), "0");
});

test("measurement filtering, ordering and edits preserve portable IDs", () => {
  service.createMeasurement({ type: "weight", value: 80, measuredAt: date });
  service.createMeasurement({ type: "waist", value: 32, measuredAt: date });
  service.createMeasurement({ type: "weight", value: 81, measuredAt: new Date(date.getTime() + 1000) });
  assert.equal(service.getMeasurements().length, 3);
  const weights = service.getMeasurements("weight");
  assert.deepEqual(weights.map((item) => item.value), [81, 80]);
  assert.equal(service.getMeasurements("waist").length, 1);
  service.updateMeasurement(weights[0].id, { type: "weight", value: 82, measuredAt: date });
  assert.equal(service.getMeasurements("weight").find((item) => item.id === weights[0].id).portableId, weights[0].portableId);
});

test("invalid values and missing records surface errors without changing data", () => {
  const count = service.getMeasurements().length;
  for (const value of [0, -1, Infinity, NaN, 101]) {
    assert.throws(() => service.createMeasurement({ type: "body_fat", value, measuredAt: date }));
  }
  assert.throws(() => service.updateMeasurement(-1, { type: "weight", value: 80, measuredAt: date }), /no longer exists/);
  assert.throws(() => service.deleteMeasurement(-1), /no longer exists/);
  assert.equal(service.getMeasurements().length, count);
});

test("deletion removes only the selected measurement", () => {
  service.createMeasurement({ type: "chest", value: 40, measuredAt: date });
  const selected = service.getMeasurements("chest")[0];
  const others = service.getMeasurements().filter((item) => item.id !== selected.id);
  service.deleteMeasurement(selected.id);
  assert.deepEqual(service.getMeasurements(), others);
  assert.throws(() => service.deleteMeasurement(selected.id), /no longer exists/);
});

test("session edits preserve identifiers, synchronize dates and protect grouped entries", () => {
  const id = sessions.saveMeasurementSession({ measuredAt: date, notes: " Morning ",
    entries: [{ type: "weight", value: 80 }, { type: "waist", value: 32 }] });
  const original = sessions.getMeasurementSession(id);
  assert.equal(original.notes, "Morning");
  assert.equal(original.entries.length, 2);
  assert.throws(() => service.deleteMeasurement(original.entries[0].id), /no longer exists/);
  assert.throws(() => sessions.saveMeasurementSession({ measuredAt: date, notes: null,
    entries: [{ type: "weight", value: 80 }, { type: "weight", value: 81 }] }, id), /once/);
  const next = new Date(date.getTime() + 86400000);
  sessions.saveMeasurementSession({ measuredAt: next, notes: "Updated",
    entries: [{ type: "weight", value: 81 }, { type: "chest", value: 40 }] }, id);
  const updated = sessions.getMeasurementSession(id);
  assert.equal(updated.entries.find((item) => item.type === "weight").portableId,
    original.entries.find((item) => item.type === "weight").portableId);
  assert.ok(updated.entries.every((item) => item.measuredAt.getTime() === next.getTime()));
  assert.equal(updated.entries.some((item) => item.type === "waist"), false);
  sessions.deleteMeasurementSession(id);
  assert.throws(() => sessions.getMeasurementSession(id), /no longer exists/);
});

test("Vault round trips sessions, merges without duplicates and rolls back conflicts", () => {
  const id = sessions.saveMeasurementSession({ measuredAt: date, notes: "Session note",
    entries: [{ type: "weight", value: 79 }, { type: "waist", value: 31 }] });
  const exported = vault.exportPortableData();
  assert.equal(exported.version, 10);
  assert.equal(exported.sessions.find((session) => session.id === id).notes, "Session note");
  assert.equal(vault.importPortableData(exported, "merge").addedMeasurements, 0);
  const conflict = JSON.parse(JSON.stringify(exported));
  const newId = "00000000-0000-4000-8000-000000009999";
  conflict.sessions.find((session) => session.id === id).id = newId;
  for (const item of conflict.measurements) if (item.sessionId === id) item.sessionId = newId;
  assert.throws(() => vault.importPortableData(conflict, "merge"), /already belongs/);
  assert.equal(sessions.getMeasurementSessions().some((session) => session.id === newId), false);
  vault.importPortableData(exported, "replace");
  assert.equal(sessions.getMeasurementSession(id).entries.length, 2);
  const invalid = JSON.parse(JSON.stringify(exported));
  invalid.sessions = [];
  assert.throws(() => vault.importPortableData(invalid, "merge"), /relationship/);
});

test("Vault v2 imports remain standalone and preserve their portable IDs", () => {
  const exported = vault.exportPortableData();
  const legacy = { ...exported, version: 2, measurements: exported.measurements
    .filter((item) => item.sessionId === null).map((item) => ({
      id: item.id, type: item.type, value: item.value, measuredAt: item.measuredAt, createdAt: item.createdAt,
    })) };
  delete legacy.sessions;
  vault.importPortableData(legacy, "replace");
  const restored = vault.exportPortableData();
  assert.equal(restored.sessions.length, 0);
  assert.deepEqual(restored.measurements.map((item) => item.id).sort(), legacy.measurements.map((item) => item.id).sort());
  assert.ok(restored.measurements.every((item) => item.sessionId === null));
});

test("expanded measurements use canonical units and round trip in Vault v4", () => {
  const { MEASUREMENT_TYPES } = require("../src/constants/measurements.ts");
  const entries = MEASUREMENT_TYPES.map((type) => ({ type, value: type === "body_fat" ? 20 : 40 }));
  const id = sessions.saveMeasurementSession({ measuredAt: date, notes: "All types", entries });
  const exported = vault.exportPortableData();
  const measurements = exported.measurements.filter((item) => item.sessionId === id);
  assert.equal(measurements.length, MEASUREMENT_TYPES.length);
  assert.equal(measurements.find((item) => item.type === "neck").value, 40);
  assert.equal(measurements.find((item) => item.type === "chest").value, 101.6);
  assert.equal(measurements.find((item) => item.type === "fat_mass").value, 40);
  assert.throws(() => vault.importPortableData({ ...exported, version: 3 }, "merge"));
  vault.importPortableData(exported, "replace");
  assert.equal(sessions.getMeasurementSession(id).entries.length, MEASUREMENT_TYPES.length);
  assert.equal(sessions.getMeasurementSession(id).entries.find((item) => item.type === "chest").value, 40);
});

test("Vault v3 sessions remain readable", () => {
  const id = sessions.saveMeasurementSession({ measuredAt: date, notes: "Legacy session",
    entries: [{ type: "weight", value: 80 }] });
  const exported = vault.exportPortableData();
  const legacy = { ...exported, version: 3, sessions: exported.sessions.filter((session) => session.id === id),
    measurements: exported.measurements.filter((item) => item.sessionId === id) };
  vault.importPortableData(legacy, "replace");
  assert.equal(sessions.getMeasurementSession(id).notes, "Legacy session");
});

test("custom types lock units on use, support multiple entries and retain archived history", () => {
  const first = custom.saveCustomMeasurementType({ name: "Morning steps", unit: "count" });
  const second = custom.saveCustomMeasurementType({ name: "Hydration", unit: "kg" });
  assert.throws(() => custom.saveCustomMeasurementType({ name: " morning steps ", unit: "count" }), /already/);
  assert.throws(() => custom.saveCustomMeasurementType({ name: "Weight", unit: "kg" }), /built-in/);
  const input = { measuredAt: date, notes: null, entries: [
    { type: "custom", customTypeId: first, value: 100 }, { type: "custom", customTypeId: second, value: 1.5 },
  ] };
  assert.throws(() => sessions.saveMeasurementSession({ ...input,
    entries: [{ type: "custom", customTypeId: first, value: 1.5 }] }), /whole number/);
  const sessionId = sessions.saveMeasurementSession(input);
  assert.equal(service.getMeasurements(`custom:${first}`).length, 1);
  assert.throws(() => custom.saveCustomMeasurementType({ name: "Steps", unit: "kg" }, first), /locked/);
  custom.archiveCustomMeasurementType(first, true);
  assert.throws(() => sessions.saveMeasurementSession(input), /Archived/);
  sessions.saveMeasurementSession(input, sessionId);
  custom.saveCustomMeasurementType({ name: "Steps", unit: "count" }, first);
  custom.archiveCustomMeasurementType(first, false);
  sessions.deleteMeasurementSession(sessionId);
  assert.throws(() => custom.saveCustomMeasurementType({ name: "Steps", unit: "kg" }, first), /locked/);
});

test("Vault v5 preserves custom definitions and rejects conflicting units atomically", () => {
  const id = custom.saveCustomMeasurementType({ name: "Sleep score", unit: "%" });
  const session = sessions.saveMeasurementSession({ measuredAt: date, notes: "Morning",
    entries: [{ type: "custom", customTypeId: id, value: 80 }, { type: "weight", value: 80 }] });
  custom.archiveCustomMeasurementType(id, true);
  const exported = vault.exportPortableData();
  assert.equal(exported.customTypes.find((item) => item.id === id).archived, true);
  assert.equal(vault.importPortableData(exported, "merge").addedCustomTypes, 0);
  const conflict = JSON.parse(JSON.stringify(exported));
  conflict.customTypes.find((item) => item.id === id).unit = "kg";
  assert.throws(() => vault.importPortableData(conflict, "merge"), /conflicting units/);
  const invalid = JSON.parse(JSON.stringify(exported));
  invalid.customTypes.find((item) => item.id === id).unitLocked = false;
  assert.throws(() => vault.importPortableData(invalid, "merge"), /Invalid custom/);
  vault.importPortableData(exported, "replace");
  assert.equal(sessions.getMeasurementSession(session).entries.find((item) => item.type === "custom").customTypeId, id);
  assert.equal(custom.getCustomMeasurementTypes().find((item) => item.id === id).unit, "%");
});

test("previous references use the latest earlier day per type and exclude the edited session", () => {
  const day = (n, hour = 12) => new Date(2037, 4, n, hour);
  const customId = custom.saveCustomMeasurementType({ name: "Reference count", unit: "count" });
  const otherId = custom.saveCustomMeasurementType({ name: "Other reference", unit: "cm" });
  service.createMeasurement({ type: "weight", value: 70, measuredAt: day(1) });
  const edited = sessions.saveMeasurementSession({ measuredAt: day(2), notes: null, entries: [
    { type: "weight", value: 71 }, { type: "custom", customTypeId: customId, value: 3 },
  ] });
  sessions.saveMeasurementSession({ measuredAt: day(3), notes: null, entries: [
    { type: "custom", customTypeId: otherId, value: 12 },
  ] });
  service.createMeasurement({ type: "weight", value: 90, measuredAt: day(4, 1) });
  service.createMeasurement({ type: "weight", value: 99, measuredAt: day(5) });
  const refs = service.getPreviousMeasurements(day(4), edited);
  assert.equal(refs.get("weight").value, 70);
  assert.equal(refs.get("weight").measuredAt.getTime(), day(1).getTime());
  assert.equal(refs.has(`custom:${customId}`), false);
  assert.equal(refs.get(`custom:${otherId}`).value, 12);
  assert.equal(service.getPreviousMeasurements(day(4)).get(`custom:${customId}`).value, 3);
  assert.equal(service.getPreviousMeasurements(day(4)).get("weight").value, 71);
});
