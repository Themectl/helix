import assert from "node:assert/strict";
import { test } from "node:test";
import { fromPalette, inherit, selectsThemectl } from "../theme.js";

const NAMES = [
  "background",
  "foreground",
  "accent",
  "black",
  "red",
  "green",
  "yellow",
  "blue",
  "magenta",
  "cyan",
  "white",
  "bright_black",
  "bright_red",
  "bright_green",
  "bright_yellow",
  "bright_blue",
  "bright_magenta",
  "bright_cyan",
  "bright_white",
  "surface",
  "border",
  "muted",
  "comment",
  "selection",
  "cursor",
  "accent_foreground",
];

const palette = Object.fromEntries(
  NAMES.map((name, i) => [name, `#0000${i.toString(16).padStart(2, "0")}`]),
);

test("inherit writes one inherits line", () => {
  assert.equal(inherit("catppuccin_frappe"), 'inherits = "catppuccin_frappe"\n');
});

test("inherit escapes a double quote", () => {
  assert.equal(inherit('a"b'), 'inherits = "a\\"b"\n');
});

test("inherit rejects a name that is not a non-empty string", () => {
  assert.throws(() => inherit(1), /non-empty string/);
  assert.throws(() => inherit(""), /non-empty string/);
});

test("fromPalette sets the background and the text color", () => {
  const theme = fromPalette(palette);
  assert.match(theme, /^"ui\.background" = \{ bg = "background" \}$/m);
  assert.match(theme, /^"ui\.text" = \{ fg = "foreground" \}$/m);
});

test("fromPalette uses the accent for the normal mode", () => {
  assert.match(
    fromPalette(palette),
    /^"ui\.statusline\.normal" = \{ fg = "accent_foreground", bg = "accent", modifiers = \["bold"\] \}$/m,
  );
});

test("fromPalette underlines an error with a red curl", () => {
  assert.match(
    fromPalette(palette),
    /^"diagnostic\.error" = \{ underline = \{ color = "red", style = "curl" \} \}$/m,
  );
});

test("fromPalette writes the palette table after all scopes", () => {
  const [scopes, colors] = fromPalette(palette).split("\n[palette]\n");
  assert.doesNotMatch(colors, /^"/m);
  assert.doesNotMatch(scopes, /^\w+ = "#/m);
  for (const name of NAMES) {
    assert.match(colors, new RegExp(`^${name} = "#[0-9a-f]{6}"$`, "m"));
  }
});

test("fromPalette uses only colors the palette has", () => {
  const [scopes] = fromPalette(palette).split("\n[palette]\n");
  const used = [...scopes.matchAll(/(?:fg|bg|color) = "([^"]+)"/g)].map((m) => m[1]);
  assert.ok(used.length > 0);
  for (const name of used) assert.ok(NAMES.includes(name), name);
  assert.doesNotMatch(fromPalette(palette), /undefined/);
});

test("fromPalette drops the alpha of a color", () => {
  const theme = fromPalette({ ...palette, border: "#30303080" });
  assert.match(theme, /^border = "#303030"$/m);
  assert.doesNotMatch(theme, /#30303080/);
});

test("fromPalette ends with one newline", () => {
  assert.match(fromPalette(palette), /[^\n]\n$/);
});

test("selectsThemectl finds the theme line", () => {
  assert.equal(selectsThemectl('theme = "themectl"\n\n[editor]\nmouse = true\n'), true);
  assert.equal(selectsThemectl("  theme   =   'themectl'"), true);
});

test("selectsThemectl rejects everything else", () => {
  assert.equal(selectsThemectl('theme = "ayu_light"'), false);
  assert.equal(selectsThemectl('# theme = "themectl"'), false);
  assert.equal(selectsThemectl('base_theme = "themectl"'), false);
  assert.equal(selectsThemectl('[editor]\nmouse = true\ntheme = "themectl"\n'), false);
  assert.equal(selectsThemectl(""), false);
});
