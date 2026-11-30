import { exec, fs, log, paths } from "themectl";
import { fromPalette, inherit, selectsThemectl } from "./theme.js";

function configDir(ctx) {
  const dir = ctx.settings.config_dir;
  return dir ? paths.expand(dir) : `${paths.config}/helix`;
}

function themeFile(ctx) {
  return `${configDir(ctx)}/themes/themectl.toml`;
}

function build(ctx) {
  const theme = ctx.section?.theme;

  if (theme === undefined) {
    log.debug("no theme in the section, used the palette");
    return fromPalette(ctx.palette);
  }
  return inherit(theme);
}

function reload(ctx) {
  if (ctx.platform === "windows") return;
  try {
    // Only the exact name: SIGUSR1 ends a process that does not handle it.
    exec("pkill", ["-USR1", "-x", "hx"]);
  } catch (e) {
    log.debug(`no reload, ${e.message}`);
  }
}

export function check(ctx) {
  const dir = configDir(ctx);
  if (!fs.exists(dir)) throw new Error(`helix config folder not found: ${dir}`);

  const config = `${dir}/config.toml`;
  if (!fs.exists(config) || !selectsThemectl(fs.read(config))) {
    log.warn(`add to the top of ${config}: theme = "themectl"`);
  }
}

export function apply(ctx) {
  fs.write(themeFile(ctx), build(ctx));
  reload(ctx);
}

export function reset(ctx) {
  fs.remove(themeFile(ctx));
}
