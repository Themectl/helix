# themectl plugin: Helix

Applies the current [themectl](https://github.com/Nico-Mayer/themectl) theme
to [Helix](https://helix-editor.com).

## Install

```sh
themectl install https://github.com/themectl/helix
```

Then select the theme once at the top of Helix's `config.toml`, before the
first table:

```toml
theme = "themectl"
```

The plugin never edits `config.toml`. It writes one file,
`themes/themectl.toml`, in Helix's config folder. `themectl doctor` tells you
when the line above is missing. It only knows this plain line, not a
`[theme]` table with `dark` and `light`.

## Reload

- macOS and Linux: the plugin sends SIGUSR1 to running `hx` processes, so
  open editors reload their config. A binary named `helix` is not signaled.
- Windows: a new theme shows on the next start, or after `:config-reload`.

## Theme section

A theme names a Helix theme:

```toml
[variants.frappe]
helix = { theme = "catppuccin_frappe" }
```

- The theme file then only has `inherits = "catppuccin_frappe"`. Any theme
  Helix can load works: built in or in Helix's `themes` folder.
- The plugin does not check the name. With a wrong name Helix shows an error
  and uses its default theme.
- Without `theme`, the plugin builds a theme from the palette: editor UI,
  syntax, diagnostics, diff and markup.
- If you set `palette = "never"` and the theme has no `helix` section, the
  plugin removes `themes/themectl.toml`. Helix then logs
  ``failed to load theme `themectl` `` and starts with its default theme.

## Settings

In `themectl.toml`:

```toml
[helix]
config_dir = "~/dotfiles/helix"
```

`config_dir` is Helix's config folder. The default is `%APPDATA%\helix` on
Windows and `~/.config/helix` on macOS and Linux.

## Development

```sh
mise install
themectl install ./
themectl plugin check .
mise run test
```
