# Proposal

## Why

themectl supports no apps itself; every app needs a plugin. This repo holds
only tooling so far, so Helix does not follow `themectl set`. The themectl
core (API 1) is finished and the yazi and zed plugins show the pattern, so
the plugin can be built now.

## What changes

- Add the plugin files: `plugin.toml`, `index.js`, `theme.js`,
  `theme.schema.json`, `settings.schema.json`.
- `apply` writes one file, `themes/themectl.toml`, in Helix's config folder.
- The theme section is `helix = { theme = "<name>" }`. The file then holds
  only `inherits = "<name>"`, so Helix loads that theme.
- Without `theme`, the plugin builds a theme from the palette: about 70
  scopes for the editor UI, syntax, diagnostics, diff and markup.
- After writing, the plugin sends SIGUSR1 to running `hx` processes on macOS
  and Linux, so they reload. On Windows nothing is sent.
- `check` skips the plugin when Helix's config folder is missing. It warns
  with the exact line when `config.toml` does not have `theme = "themectl"`.
- `reset` removes `themes/themectl.toml`.
- A `[helix]` setting `config_dir` overrides the config folder.
- Add a `README.md`, tests for the pure logic, and Node plus a `test` task in
  `mise.toml`.
- Update `AGENTS.md` with the decisions made here.

Not in this change:

- Editing `config.toml`. The user sets `theme = "themectl"` once.
- Checking that the named theme exists in Helix. A wrong name makes Helix
  fall back to its default theme.
- A theme file shipped by the themectl theme (a `source` key as in yazi). No
  theme in the themes repo needs it.
- Reloading Helix on Windows, and reloading processes that are not named
  `hx`.
- The "not built yet" line for helix in the themectl README. That is a
  change in the cli repo.

## Capabilities

### New capabilities

- `helix-theme`: how the plugin turns the current themectl theme into
  Helix's `themectl` theme file, including the theme section, the palette
  fallback, the reload, the health check and the reset.

### Modified capabilities

None.

## Impact

- New files at the repo root: `plugin.toml`, `index.js`, `theme.js`,
  `theme.schema.json`, `settings.schema.json`, `README.md`, a test file.
- `mise.toml` gets Node for the tests. The plugin itself has no dependencies.
- `AGENTS.md` decisions are updated.
- On the user's machine: one file in Helix's config folder, and one `pkill`
  call per apply on macOS and Linux. No network use.
- All 8 families in the themes repo already ship `helix = { theme = "..." }`,
  so they work without a change there.
