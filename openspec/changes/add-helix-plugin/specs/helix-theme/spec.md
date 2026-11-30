# Spec delta

## Purpose

Applies the current themectl theme to the Helix editor by writing one theme
file that Helix loads, without touching the user's own Helix config.

## ADDED Requirements

### Requirement: Theme file output

On apply, the plugin SHALL write exactly one file, `themes/themectl.toml`, in
Helix's config folder. The plugin MUST NOT create or change any other file.

#### Scenario: Theme is applied

- **WHEN** themectl applies a theme and Helix's config folder exists
- **THEN** `themes/themectl.toml` holds the Helix theme for that themectl
  theme

#### Scenario: User config is untouched

- **WHEN** themectl applies a theme
- **THEN** `config.toml`, `languages.toml` and every other file in Helix's
  config folder is unchanged

### Requirement: Theme from a name

When the theme section has `theme`, the plugin SHALL write a theme file that
only inherits the Helix theme with that name.

#### Scenario: Section names a theme

- **WHEN** the section is `{ theme = "catppuccin_frappe" }`
- **THEN** the theme file is the single line `inherits = "catppuccin_frappe"`

#### Scenario: Helix shows the named theme

- **WHEN** Helix starts with `theme = "themectl"` after that apply
- **THEN** Helix shows its `catppuccin_frappe` theme

### Requirement: Theme from the palette

When the theme section is missing or has no `theme`, the plugin SHALL build
the theme file from the palette. The built theme SHALL set colors for the
editor UI, syntax, diagnostics, diff and markup, and SHALL NOT inherit
another theme.

#### Scenario: Theme has no helix section

- **WHEN** the current theme has no `helix` section
- **THEN** the theme file sets the editor background to the palette
  `background` and the text color to the palette `foreground`

#### Scenario: Section without a theme name

- **WHEN** the section is an empty table
- **THEN** the theme is built from the palette

#### Scenario: Palette color has alpha

- **WHEN** a palette color is `#rrggbbaa`
- **THEN** the theme file uses its first seven characters, `#rrggbb`

#### Scenario: Helix accepts the built theme

- **WHEN** Helix starts with `theme = "themectl"` after a palette apply
- **THEN** Helix starts without a theme error and its log has no theme
  warning

### Requirement: Invalid theme name

If `theme` in the section is not a string or is empty, apply SHALL fail with
a message that names the problem and SHALL NOT change the theme file.

#### Scenario: Theme is not a string

- **WHEN** the section is `{ theme = 1 }`
- **THEN** apply fails with a message that asks for `theme` as a string, and
  the existing theme file is unchanged

#### Scenario: Theme is empty

- **WHEN** the section is `{ theme = "" }`
- **THEN** apply fails and the existing theme file is unchanged

### Requirement: Reload of running editors

After writing the theme file on macOS and Linux, the plugin SHALL send
SIGUSR1 to the running processes named exactly `hx`. On Windows the plugin
SHALL send nothing. A reload that cannot run SHALL NOT fail the apply.

#### Scenario: Helix is running on macOS or Linux

- **WHEN** an `hx` process runs with `theme = "themectl"` and themectl
  applies another theme
- **THEN** that editor shows the new theme without a restart

#### Scenario: No editor is running

- **WHEN** no `hx` process runs
- **THEN** apply succeeds

#### Scenario: Signal tool is missing

- **WHEN** `pkill` is not installed
- **THEN** apply succeeds and the theme file is written

#### Scenario: Windows

- **WHEN** themectl applies a theme on Windows
- **THEN** the theme file is written and no process is signaled

### Requirement: Health check

The check SHALL skip the plugin with a message when Helix's config folder
does not exist. When the folder exists but `config.toml` does not set
`theme = "themectl"`, the check SHALL warn with the exact line to add, and
the plugin SHALL still apply.

#### Scenario: Helix is not set up

- **WHEN** Helix's config folder does not exist
- **THEN** the plugin is skipped with a message and no file is written

#### Scenario: Config does not select the theme

- **WHEN** `config.toml` is missing, or sets another theme, or has the line
  only as a comment
- **THEN** a warning shows `theme = "themectl"` and the path of
  `config.toml`, and the theme file is still written

#### Scenario: Config selects the theme

- **WHEN** `config.toml` has the line `theme = "themectl"`
- **THEN** no warning is shown

### Requirement: Reset

On reset, the plugin SHALL remove `themes/themectl.toml` and no other file. A
missing file SHALL NOT be an error.

#### Scenario: Plugin is no longer supported

- **WHEN** themectl resets the plugin and the theme file exists
- **THEN** the file is removed and `config.toml` is unchanged

#### Scenario: Nothing to remove

- **WHEN** themectl resets the plugin and the theme file does not exist
- **THEN** reset succeeds

### Requirement: Config folder location

The plugin SHALL use Helix's default config folder for the platform:
`%APPDATA%\helix` on Windows and `helix` in the user config folder on macOS
and Linux. When the `[helix]` setting `config_dir` is set, the plugin SHALL
use that folder instead, for apply, check and reset.

#### Scenario: Default on Windows

- **WHEN** `config_dir` is not set on Windows
- **THEN** the theme file is `%APPDATA%\helix\themes\themectl.toml`

#### Scenario: Default on macOS and Linux

- **WHEN** `config_dir` is not set on macOS or Linux and the user config
  folder is the default `~/.config`
- **THEN** the theme file is `~/.config/helix/themes/themectl.toml`

#### Scenario: Custom folder

- **WHEN** `config_dir = "~/dotfiles/helix"` is set
- **THEN** the theme file is `~/dotfiles/helix/themes/themectl.toml`

### Requirement: Section and settings schemas

The plugin SHALL ship a schema for the `helix` theme section that allows only
the string key `theme`, and a schema for the `[helix]` settings that allows
only the string key `config_dir`, so editors flag any other key.

#### Scenario: Unknown key in the section

- **WHEN** a theme file has `helix = { name = "nord" }` and the editor uses
  the generated themectl schema
- **THEN** the editor flags `name`
