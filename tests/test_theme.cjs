const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const source = fs.readFileSync(require.resolve("../src/theme/palette.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
new Function("exports", compiled)(exportsObject);
const { darkColors, lightColors, resolveColor, resolveStyles } = exportsObject;

function contrast(a, b) {
  const luminance = (hex) => {
    const channels = hex.slice(1).match(/../g).map((part) => parseInt(part, 16) / 255)
      .map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("light and dark text and muted text meet contrast on their surfaces", () => {
  for (const palette of [darkColors, lightColors]) {
    for (const foreground of [palette.text, palette.muted]) {
      for (const background of [palette.background, palette.surface]) {
        assert.ok(contrast(foreground, background) >= 4.5);
      }
    }
  }
  assert.ok(contrast("#FFFFFF", "#7E22CE") >= 4.5);
});

test("theme resolution preserves alpha, layout and fixed colors", () => {
  assert.equal(resolveColor("#10B98166", "light"), "#04785766");
  assert.equal(resolveColor("#7E22CE", "light"), "#7E22CE");
  assert.equal(resolveColor("#F8F8F8", "dark"), "#F8F8F8");
  assert.deepEqual(resolveStyles({ card: { backgroundColor: "#161616", padding: 12 } }, "light"),
    { card: { backgroundColor: "#FFFFFF", padding: 12 } });
});
