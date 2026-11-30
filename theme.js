const POPUP = { fg: "foreground", bg: "surface" };

const SCOPES = {
  comment: { fg: "comment", mod: ["italic"] },
  string: { fg: "green" },
  keyword: { fg: "magenta" },
  label: { fg: "magenta" },
  function: { fg: "blue" },
  type: { fg: "yellow" },
  constructor: { fg: "yellow" },
  constant: { fg: "bright_red" },
  variable: { fg: "foreground" },
  operator: { fg: "muted" },
  punctuation: { fg: "muted" },
  tag: { fg: "red" },
  attribute: { fg: "cyan" },
  special: { fg: "accent" },

  "markup.heading": { fg: "accent", mod: ["bold"] },
  "markup.bold": { mod: ["bold"] },
  "markup.italic": { mod: ["italic"] },
  "markup.strikethrough": { mod: ["crossed_out"] },
  "markup.link.url": { fg: "accent", mod: ["underlined"] },
  "markup.link.text": { fg: "accent" },
  "markup.raw": { fg: "green" },
  "markup.quote": { fg: "comment", mod: ["italic"] },
  "markup.list": { fg: "red" },

  "diff.plus": { fg: "green" },
  "diff.delta": { fg: "yellow" },
  "diff.minus": { fg: "red" },

  error: { fg: "red" },
  warning: { fg: "yellow" },
  info: { fg: "blue" },
  hint: { fg: "cyan" },
  "diagnostic.error": { curl: "red" },
  "diagnostic.warning": { curl: "yellow" },
  "diagnostic.info": { curl: "blue" },
  "diagnostic.hint": { curl: "cyan" },
  "diagnostic.unnecessary": { mod: ["dim"] },
  "diagnostic.deprecated": { mod: ["crossed_out"] },

  "ui.background": { bg: "background" },
  "ui.text": { fg: "foreground" },
  "ui.text.focus": { fg: "accent", mod: ["bold"] },
  "ui.text.inactive": { fg: "muted" },
  "ui.text.directory": { fg: "blue" },
  "ui.cursor": { fg: "background", bg: "muted" },
  "ui.cursor.primary": { fg: "background", bg: "cursor" },
  "ui.cursor.match": { bg: "border", mod: ["bold"] },
  "ui.selection": { bg: "selection" },
  "ui.highlight": { bg: "selection" },
  "ui.cursorline.primary": { bg: "surface" },
  "ui.linenr": { fg: "muted" },
  "ui.linenr.selected": { fg: "foreground" },
  "ui.statusline": { fg: "foreground", bg: "surface" },
  "ui.statusline.inactive": { fg: "muted", bg: "surface" },
  "ui.statusline.normal": { fg: "accent_foreground", bg: "accent", mod: ["bold"] },
  "ui.statusline.insert": { fg: "background", bg: "green", mod: ["bold"] },
  "ui.statusline.select": { fg: "background", bg: "magenta", mod: ["bold"] },
  "ui.bufferline": { fg: "muted", bg: "surface" },
  "ui.bufferline.active": { fg: "accent_foreground", bg: "accent", mod: ["bold"] },
  "ui.popup": POPUP,
  "ui.help": POPUP,
  "ui.menu": POPUP,
  "ui.menu.selected": { fg: "accent_foreground", bg: "accent" },
  "ui.menu.scroll": { fg: "muted", bg: "surface" },
  "ui.window": { fg: "border" },
  "ui.virtual": { fg: "border" },
  "ui.virtual.ruler": { bg: "surface" },
  "ui.virtual.inlay-hint": { fg: "comment" },
  "ui.virtual.jump-label": { fg: "accent", mod: ["bold"] },
  "ui.debug": { fg: "red" },
};

function style({ fg, bg, mod, curl }) {
  const parts = [];
  if (fg) parts.push(`fg = "${fg}"`);
  if (bg) parts.push(`bg = "${bg}"`);
  if (curl) parts.push(`underline = { color = "${curl}", style = "curl" }`);
  if (mod) parts.push(`modifiers = [${mod.map((m) => `"${m}"`).join(", ")}]`);
  return `{ ${parts.join(", ")} }`;
}

export function fromPalette(palette) {
  const scopes = Object.entries(SCOPES).map(([scope, s]) => `"${scope}" = ${style(s)}\n`);
  // Helix colors have no alpha; the palette may be #rrggbbaa.
  const colors = Object.entries(palette).map(([name, c]) => `${name} = "${c.slice(0, 7)}"\n`);
  return `${scopes.join("")}\n[palette]\n${colors.join("")}`;
}

export function inherit(name) {
  if (typeof name !== "string" || name === "") {
    throw new Error('the helix section needs "theme" as a non-empty string');
  }
  return `inherits = ${JSON.stringify(name)}\n`;
}

export function selectsThemectl(configToml) {
  // A theme line below a table header belongs to that table.
  const top = configToml.split(/^\s*\[/m)[0];
  return /^\s*theme\s*=\s*["']themectl["']/m.test(top);
}
