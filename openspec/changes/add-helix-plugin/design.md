# Design

## Context

See `proposal.md` for the motivation and `specs/helix-theme/spec.md` for the
behavior. The yazi plugin (`../yazi`) is the model; this design only records
what differs. Facts that shape it, checked against the themectl source and a
local Helix 25.07.1 on Windows:

- The plugin API has `fs.read/write/remove/exists`, `exec`, `log` and
  `paths`. It has no TOML reader and no way to send a signal other than
  running a program.
- `fs.write` creates missing parent folders and skips unchanged content.
- A `check` hook that throws makes themectl skip `apply` for that plugin.
- `ctx.palette` always has all 26 colors; the core derives `surface`,
  `border`, `muted`, `comment`, `selection`, `cursor` and
  `accent_foreground` when the theme has none.
- `paths.config` is `%APPDATA%` on Windows and the XDG config folder
  (`~/.config`) on macOS and Linux. Helix's config folder on this machine is
  `%APPDATA%\helix`.
- A Helix theme is a TOML file: scope keys at the top, then a `[palette]`
  table with named colors. `inherits = "<name>"` loads another theme first.
  The built-in `catppuccin_frappe.toml` uses exactly this.
- All 8 families in the themes repo have `helix = { theme = "..." }` for
  every variant.
- The user's `config.toml` has `theme = "ayu_light"` today.

Not verified, covered by tasks:

- That SIGUSR1 makes Helix read the theme file again, not only
  `config.toml`. Helix documents the signal for a config reload.
- That Helix takes only `#rrggbb` colors. The plugin cuts the alpha either
  way.
- What Helix does when `config.toml` selects `themectl` and the file is gone
  (the state after `reset`).
- Whether a user theme that only has `inherits` and a name different from
  its parent loads without a warning.

## Goals / Non-goals

**Goals:**

- The plugin knows no theme names. A named theme is passed to Helix as is.
- Pure logic that is testable without themectl.
- A reload can never fail an apply.

**Non-goals:**

- Full coverage of Helix's scopes in the palette theme.
- Finding Helix's runtime folder to check a theme name.
- Different palette mappings for light and dark themes.
- Handling `palette = "never"` inside the plugin. The core handles it when
  the theme has no section.
- Per-workspace `.helix/config.toml` files.

## Decisions

### Two modules: `index.js` and `theme.js`

Same split as yazi. `index.js` exports the hooks and does all I/O through
the `themectl` module. `theme.js` has no imports and holds pure functions:

- `fromPalette(palette)` returns the theme as a TOML string.
- `inherit(name)` returns `inherits = "<name>"` plus a newline. The name is
  quoted with `JSON.stringify`, which gives a valid TOML string.
- `selectsThemectl(text)` tells whether a `config.toml` text selects the
  theme.

Why: Node cannot resolve the `themectl` import, so only a module without it
can be tested with `node --test`.

### Apply flow

```
section?.theme
   | undefined ---------------------> fromPalette(ctx.palette)
   v
not a string, or "" ----------------> throw
   v
inherit(theme)
   v
fs.write(<config>/themes/themectl.toml)
   v
reload (macOS and Linux only)
```

The content is built before `fs.write`, so a failed apply leaves the old
file.

Alternative: check the name against Helix's `runtime/themes` folder.
Rejected: the runtime folder depends on how Helix was installed, and user
themes live in a second folder. A wrong name shows in Helix as an error and
the default theme.

### Palette theme

`fromPalette` writes one line per scope, then a `[palette]` table with all
palette colors under their themectl names. Scope lines refer to those names,
so the file stays readable. Every palette color is cut to `#rrggbb`. The
output has no comments and ends with a newline.

A scope entry in the source table has `fg`, `bg`, `mod` (a list of Helix
modifiers) and `curl` (an underline color). The emitter turns it into
`"scope" = { fg = "x", bg = "y", modifiers = ["bold"] }` and
`underline = { color = "x", style = "curl" }`. No TOML library is needed.

Syntax, same colors as the zed plugin where it has the scope:

| Scope | Style |
| --- | --- |
| `comment` | fg `comment`, italic |
| `string` | fg `green` |
| `keyword`, `label` | fg `magenta` |
| `function` | fg `blue` |
| `type`, `constructor` | fg `yellow` |
| `constant` | fg `bright_red` |
| `variable` | fg `foreground` |
| `operator`, `punctuation` | fg `muted` |
| `tag` | fg `red` |
| `attribute` | fg `cyan` |
| `special` | fg `accent` |

Markup and diff:

| Scope | Style |
| --- | --- |
| `markup.heading` | fg `accent`, bold |
| `markup.bold` | bold |
| `markup.italic` | italic |
| `markup.strikethrough` | crossed_out |
| `markup.link.url` | fg `accent`, underlined |
| `markup.link.text` | fg `accent` |
| `markup.raw` | fg `green` |
| `markup.quote` | fg `comment`, italic |
| `markup.list` | fg `red` |
| `diff.plus` | fg `green` |
| `diff.delta` | fg `yellow` |
| `diff.minus` | fg `red` |

Diagnostics:

| Scope | Style |
| --- | --- |
| `error`, `warning`, `info`, `hint` | fg `red`, `yellow`, `blue`, `cyan` |
| `diagnostic.error`, `.warning`, `.info`, `.hint` | curl underline in the same colors |
| `diagnostic.unnecessary` | dim |
| `diagnostic.deprecated` | crossed_out |

Editor UI:

| Scope | Style |
| --- | --- |
| `ui.background` | bg `background` |
| `ui.text` | fg `foreground` |
| `ui.text.focus` | fg `accent`, bold |
| `ui.text.inactive` | fg `muted` |
| `ui.text.directory` | fg `blue` |
| `ui.cursor` | fg `background`, bg `muted` |
| `ui.cursor.primary` | fg `background`, bg `cursor` |
| `ui.cursor.match` | bg `border`, bold |
| `ui.selection` | bg `selection` |
| `ui.highlight` | bg `selection` |
| `ui.cursorline.primary` | bg `surface` |
| `ui.linenr` | fg `muted` |
| `ui.linenr.selected` | fg `foreground` |
| `ui.statusline` | fg `foreground`, bg `surface` |
| `ui.statusline.inactive` | fg `muted`, bg `surface` |
| `ui.statusline.normal` | fg `accent_foreground`, bg `accent`, bold |
| `ui.statusline.insert` | fg `background`, bg `green`, bold |
| `ui.statusline.select` | fg `background`, bg `magenta`, bold |
| `ui.bufferline` | fg `muted`, bg `surface` |
| `ui.bufferline.active` | fg `accent_foreground`, bg `accent`, bold |
| `ui.popup`, `ui.help`, `ui.menu` | fg `foreground`, bg `surface` |
| `ui.menu.selected` | fg `accent_foreground`, bg `accent` |
| `ui.menu.scroll` | fg `muted`, bg `surface` |
| `ui.window` | fg `border` |
| `ui.virtual` | fg `border` |
| `ui.virtual.ruler` | bg `surface` |
| `ui.virtual.inlay-hint` | fg `comment` |
| `ui.virtual.jump-label` | fg `accent`, bold |
| `ui.debug` | fg `red` |

Scopes that are not listed fall back to their parent scope in Helix
(`function.macro` uses `function`, `ui.virtual.whitespace` uses
`ui.virtual`). The table is the starting point; small changes after a visual
check in Helix are expected and do not change the spec.

Alternative: inherit a built-in base16 theme and only replace its palette.
Rejected: the result depends on which themes the Helix install ships, and a
base16 palette has no place for `accent`, `surface` and `selection`.

Alternative: a full theme with 120+ scopes. Rejected in the exploration: a
lot of keys for a path that no shipped theme uses.

### Reload

```
platform is windows -----> return
exec("pkill", ["-USR1", "-x", "hx"])   exit code ignored
```

The call is inside a `try`; a failure is a `log.debug` line. `exec` throws
when `pkill` is not installed, so no `which` check is needed. `pkill` exits
with 1 when no process matches, which is the normal case.

Only the exact name `hx` is signaled. SIGUSR1 ends a process that does not
handle it, so a wider match could kill a different program. Some Linux
packages install the editor as `helix`; those users reload by hand. This is
narrower than the exploration proposed (`hx` and `helix`), for that reason.

The signal is sent on every apply, also when the file did not change. A
config reload of an unchanged theme is harmless, and it saves a read and a
compare.

Alternative: a `process_name` setting. Rejected for now: no user needs it
yet, and it can be added without breaking anything.

### Config folder

`ctx.settings.config_dir` when set, passed through `paths.expand`. Otherwise
`paths.config` joined with `helix`, the same on every platform. One helper
is used by `apply`, `check` and `reset`.

### Check

- Throw `helix config folder not found: <path>` when the folder is missing.
  This skips apply.
- Otherwise read `config.toml` if it exists and pass it to
  `selectsThemectl`. If it returns false, or the file is missing, `log.warn`
  `add to <path>: theme = "themectl"`. Do not throw, or apply would be
  skipped and the user could never finish the one-time setup.

`selectsThemectl` drops comment lines, then looks for a line that starts
with `theme = "themectl"` (single or double quotes, any spacing). A regex
instead of a parser, as in yazi: a wrong match only causes a missing or
extra hint.

Alternative: also accept a `[theme]` table with `dark` and `light`, which
newer Helix versions have. Rejected: the plugin writes one file for both
modes, so the plain line always works and is what the hint shows. This is
narrower than the exploration proposed.

### Reset

`fs.remove` on the theme file only. No signal is sent. `config.toml` still
selects the theme after a reset; a task checks what Helix does then, and the
README says it.

### Schemas

- `theme.schema.json`: object with the string property `theme`,
  `additionalProperties: false`.
- `settings.schema.json`: object with the string property `config_dir`,
  `additionalProperties: false`. The core adds its own `palette` key.

### Tests and tooling

`test/theme.test.js` runs with `node --test`. `mise.toml` gets `node` and a
`test` task, copied from the yazi plugin. No package manager and no
dependencies.

## Risks / trade-offs

- [SIGUSR1 may reload `config.toml` but keep the old theme in memory] → A
  task tests it on macOS. If the theme does not change, stop and report; the
  reload requirement and the README then need a new decision.
- [A process named `hx` that is not Helix is ended by SIGUSR1] → Accepted.
  The match is exact, and a user can only signal their own processes.
- [Scope names or the underline syntax are wrong for Helix 25.07.1] → A task
  starts Helix with the palette theme and reads its log for theme warnings.
- [Some themes set the palette `selection` to the foreground color (found in
  the yazi change for GitHub and Nord), so selected text would be
  unreadable] → Those families ship a `helix` section, so they do not use
  the palette theme. The visual check covers one dark and one light palette
  theme; if selection is unreadable there, mix it in `index.js` with
  `color.mix`.
- [A wrong theme name in a themectl theme gives the Helix default theme and
  an error line] → Accepted and stated in the README.
- [After `reset`, `config.toml` selects a theme without a file] → A task
  tests it and the README states the result. Reset only happens when the
  user sets `palette = "never"` and the theme has no section.
- [The reload is only tested on macOS, not on Linux] → Both use the same
  `pkill` call; a failure there cannot fail the apply.
