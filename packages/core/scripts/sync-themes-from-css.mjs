/**
 * Syncs the `schemes` of `src/default-theme.json` from the web reference
 * stylesheet `packages/react/src/styles/css/themes.css`.
 *
 * The web CSS file is the source of truth for the built-in palettes. The
 * JSON keeps the Material Theme Builder structure so that users who want
 * to customize every color can supply a file with the exact same shape
 * (this file doubles as the shape reference for custom themes).
 *
 * Conversions:
 *   - `rgb(r g b)` / `rgb(r, g, b)` → `#rrggbb`
 *   - `shadow`: `themes.css` may carry rgba() values that React Native
 *     shadowColor does not support reliably, so the shadow follows the
 *     same rule the web ThemeProvider applies at runtime: dark themes
 *     get white (#ffffff), light themes get black (#000000).
 *   - `seed`, `coreColors` and `palettes` are metadata and are left
 *     untouched.
 *
 * Run with: npm run sync:themes   (from packages/core)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const cssPath = resolve(here, "../../react/src/styles/css/themes.css");
const jsonPath = resolve(here, "../src/default-theme.json");

const css = readFileSync(cssPath, "utf8");
const json = JSON.parse(readFileSync(jsonPath, "utf8"));

function parseColor(value) {
  const v = value.trim();
  const rgb = v.match(/^rgb\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*\)$/);
  if (rgb) {
    return (
      "#" +
      rgb
        .slice(1, 4)
        .map((n) => Number(n).toString(16).padStart(2, "0"))
        .join("")
    );
  }
  return v; // already a literal color string
}

function kebabToCamel(key) {
  return key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

const themeBlocks = [...css.matchAll(/\.([a-z-]+)\s*\{([\s\S]*?)\}/g)];
let updated = 0;

for (const [, name, body] of themeBlocks) {
  const scheme = json.schemes[name];
  if (!scheme) {
    console.warn(`Skipping unknown theme "${name}" from themes.css`);
    continue;
  }
  const vars = [...body.matchAll(/--md-sys-color-([a-z-]+):\s*(.+?);/g)];
  for (const [, token, raw] of vars) {
    const key = kebabToCamel(token);
    if (!(key in scheme)) {
      console.warn(`Token "${token}" (theme "${name}") not in scheme; skipped`);
      continue;
    }
    if (key === "shadow") {
      // Follow the web ThemeProvider runtime rule instead of the CSS value
      // (CSS may use rgba(), which RN shadowColor cannot rely on).
      scheme[key] = name.startsWith("dark") ? "#ffffff" : "#000000";
      continue;
    }
    scheme[key] = parseColor(raw);
  }
  updated += 1;
}

writeFileSync(jsonPath, JSON.stringify(json, null, 2) + "\n");
console.log(`Synced ${updated} theme scheme(s) from themes.css.`);