# Tasks

## 1. Scaffold

- [x] 1.1 Add `plugin.toml` (`name = "helix"`, `api = 1`, `description`, `version = "0.1.0"`, `palette = true`) and an `index.js` with an empty `apply`; verify `themectl plugin check .` passes
- [x] 1.2 Add `node` to `mise.toml` and a `test` task that runs `node --test`, as in `../yazi/mise.toml`; verify `mise run test` starts `node --test`
- [x] 1.3 Add `theme.schema.json` (only `theme`, strict) and `settings.schema.json` (only `config_dir`, strict); verify `themectl plugin check .` still passes

## 2. Theme logic (`theme.js`)

- [x] 2.1 Implement `inherit(name)`. Add tests in `test/theme.test.js`: `catppuccin_frappe` gives exactly `inherits = "catppuccin_frappe"` plus one newline, a name with a double quote is escaped; verify `mise run test` passes
- [x] 2.2 Implement `fromPalette(palette)` with the tables from `design.md`, returning a TOML string. Add tests: `ui.background` uses `background` as `bg` and `ui.text` uses `foreground` as `fg`, `ui.statusline.normal` has `bg = "accent"` and bold, `diagnostic.error` has a curl underline in `red`, the `[palette]` table comes after every scope line and has all 26 palette keys, every color name used by a scope is a key in `[palette]`, a `#rrggbbaa` palette color is written as `#rrggbb`, no `undefined` appears, the output ends with one newline; verify `mise run test` passes
- [x] 2.3 Implement `selectsThemectl(text)`. Add tests: `theme = "themectl"` is true, single quotes and extra spaces are true, another theme name is false, the line commented out is false, `base_theme = "themectl"` is false, an empty string is false; verify `mise run test` passes

## 3. Hooks (`index.js`)

- [x] 3.1 Add the config folder helper (`config_dir` setting through `paths.expand`, else `paths.config` plus `helix`); verify with a temporary `config_dir` in `themectl.toml` that `themectl refresh -v` writes into that folder
- [x] 3.2 Implement `apply` as in the design flow: palette when there is no `theme`, fail when `theme` is not a string or is empty, else `inherit`, then write `themes/themectl.toml`. Verify by `themectl install ./` and `themectl set` against the temporary `config_dir` for four cases: a family from the themes repo (file is the one `inherits` line), a local theme without a helix section (palette theme), a local theme with `helix = { theme = 1 }` (plugin fails, file unchanged), and `palette = "never"` plus the theme without a section (file removed by `reset`, see 3.4)
- [x] 3.3 Implement the reload after the write: nothing on Windows, else `pkill -USR1 -x hx` inside a `try` with the exit code ignored. Verify on Windows that `themectl set` succeeds; the macOS check is task 4.4
- [x] 3.4 Implement `reset`: remove the theme file. Verify with the last case of 3.2 that the file is gone and a second run does not fail
- [x] 3.5 Implement `check`: throw when the config folder is missing, warn with `add to <path>: theme = "themectl"` when `config.toml` does not select the theme. Verify with `themectl doctor` for three cases: missing folder (skipped with message), `config.toml` with `theme = "ayu_light"` (warning, file still written on `set`), `config.toml` with `theme = "themectl"` (no warning)
- [x] 3.6 Add a `README.md` in the form of `../yazi/README.md`: install command, the one-time `theme = "themectl"` line, the `helix = { theme }` section with one example, the palette fallback, the note that a wrong theme name gives Helix's default theme, the `config_dir` setting, the reload (SIGUSR1 to `hx` on macOS and Linux; on Windows next start or `:config-reload`; a binary named `helix` is not signaled), the note that `check` only knows the plain `theme = "themectl"` line and not a `[theme]` table, the development commands; verify each command in it runs as written

## 4. Verify in Helix

- [ ] 4.1 Remove the temporary `config_dir` so the plugin writes `themes/themectl.toml` into the real Helix config folder. Copy the user's `config.toml` to a temp file and set `theme = "themectl"` there (do not edit the real `config.toml`; the copy keeps `color-modes = true`). Apply `catppuccin` frappe and start `hx -c <temp file>`; verify Helix shows Catppuccin Frappe and `:log-open` has no theme warning. If Helix does not load the theme this way, stop and ask the user to set the line in their own config
- [ ] 4.2 Apply a palette theme, one dark and one light, and start Helix 25.07.1 as in 4.1 with a Rust or JavaScript file and a Markdown file; verify `:log-open` has no theme warning and that text, selection, cursor, cursor line, line numbers, statusline in normal, insert and select mode, bufferline, the file picker, the completion menu, a popup, diagnostics and syntax colors are readable. Fix mapping entries that are wrong and verify `mise run test` still passes
- [x] 4.3 Run the reset from 3.4 against the real config folder and start Helix as in 4.1; note what Helix does when the theme file is gone, add one sentence about it to `README.md`, then apply a theme again and verify Helix is themed
- [ ] 4.4 On macOS (done by the user): install the plugin, set `theme = "themectl"`, open `hx`, run `themectl set` with another theme; verify the open editor changes its theme without a restart, that `themectl set` succeeds when no `hx` runs, and that it succeeds with `pkill` missing (run once with a `PATH` that has `themectl` but not `/usr/bin`). Record the result in `README.md` and `AGENTS.md`. If the theme does not change, stop and report before going on
- [x] 4.5 Update the "Decided" list in `AGENTS.md`: the palette theme has about 70 scopes, the `config_dir` setting, only the exact process name `hx` is signaled, `check` looks for the plain `theme = "themectl"` line; verify no line there contradicts `specs/helix-theme/spec.md`

## Workflow follow-up

- cli repo, separate change: replace "not built yet" for helix in the README plugin table.
- Archive this change after the code review.
