# themectl plugin: Helix

A [themectl](https://github.com/Nico-Mayer/themectl) plugin that applies the
current theme to Helix. Built after the themectl core (Rust rewrite) is
finished; the plugin contract is in themectl's `docs/plugins.md` and
`themectl.d.ts`.

## Setup

`mise install` installs the tools, then runs `mise run setup`: it syncs
agent skills and installs the hk git hooks.

## Workflow

Changes go through OpenSpec: `/opsx:propose`, `/opsx:apply`,
`/opsx:archive`.

## Plugin contract (summary)

- Files: `plugin.toml` (`name = "helix"`, `api = 1`, `description`,
  optional `version`, `platforms`, `palette = true`), `index.js` (exports
  `apply`, optional `check`, `supports`, `reset`), optional
  `theme.schema.json` and `settings.schema.json`.
- `ctx`: `theme` (family, variant, appearance), `section` (this plugin's
  merged theme section or null), `palette` (always full), `settings` (the
  `[helix]` table in `themectl.toml`), `wallpaper`, `platform`.
- API from `import { ... } from 'themectl'`: `paths`, `fs`, `edit`,
  `exec`, `which`, `asset`, `color`, `log`.
- Use `ctx.section` when the theme has one; otherwise build the theme from
  `ctx.palette`.
- Check it with `themectl plugin check .`; develop with
  `themectl install ./` and `themectl refresh`.

## Decided

- Never edit the user's config: it lives in dotfiles. Write only files
  named `themectl`; the user points the config at them once. `check`
  warns with the exact line when it is missing.
- `reset` removes the `themectl` files.
- Platforms: all.
- Writes `themes/themectl.toml` in helix's config folder with
  `inherits = "<theme>"` (or a palette-built theme). The user sets once in
  `config.toml`: `theme = "themectl"`.
- Theme section: `helix = { theme = "catppuccin_frappe" }`.
- Reload: SIGUSR1 to running `hx` processes on macOS and Linux (documented
  in helix's configuration docs); on Windows the change applies on the next
  start or `:config-reload`. Only the exact process name `hx` is signaled:
  SIGUSR1 ends a process that does not handle it.
- The palette-built theme has about 70 scopes (editor UI, syntax,
  diagnostics, diff, markup) in `theme.js`. Other scopes fall back to
  their parent scope.
- Setting: `[helix] config_dir` overrides helix's config folder.
- `check` looks for the plain line `theme = "themectl"`, not a `[theme]`
  table.
- The theme name is not checked. With a wrong name helix warns and uses its
  default theme.
