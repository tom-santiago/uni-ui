/**
 * Material 3 theme color resolution for React Native.
 *
 * Themes (`MaterialColorScheme`) use camelCase keys (`surfaceVariant`);
 * components expose kebab-case names (`"surface-variant"`), same API as
 * web. This file holds the shared conversion helpers.
 */

/** Tokens that have an official `on-*` pair in M3 (same rule as web). */
const HAS_ON_PAIR = /^(primary|secondary|tertiary|error)(-container|-fixed)?$/;

/** Tonal pair base: the tonal variant uses the `-container` token (same as web). */
const TONAL_BASE = /^(primary|secondary|tertiary|error)$/;

/**
 * Contrasts that do not follow the `on-*` convention — identical to web
 * (`utils/color.ts`); other tokens fall back to `on-surface`.
 */
const FG_OVERRIDES: Record<string, string> = {
  "surface-tint": "on-primary",
  "inverse-surface": "inverse-on-surface",
};

/** Converts a kebab-case name to the color scheme camelCase key. */
function themeColorKey(color: string): string {
  return color.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

/**
 * Resolves a theme color name (e.g. `"primary"`, `"surface-variant"`) to
 * the scheme's literal value (hex).
 *
 * @returns The token value, or `undefined` if the theme does not have it.
 */
export function resolveThemeColor(
  theme: object,
  color: string,
): string | undefined {
  return (theme as Record<string, string>)[themeColorKey(color)];
}

/** Resolved contrast color pair (literal values, not CSS references). */
export interface ThemeColorPair {
  /** Token background color (hex). */
  bg: string;
  /** Contrast color — text/icon (hex). */
  fg: string;
}

/**
 * Resolves an M3 token into the contrast pair `{ bg, fg }` — the native
 * equivalent of web's `resolveM3ColorPair`, returning the real hex values
 * from the theme object.
 *
 * Conventions (identical to web): when the official `on-<token>` pair
 * exists (primary/secondary/tertiary/error and derivatives, including
 * `-container` and `-fixed`), the contrast uses `on-<bg>`; otherwise it
 * falls back to `on-surface`, with `surface-tint` and `inverse-surface`
 * overrides.
 *
 * Fallbacks for partial themes: `bg` tries the base token itself and,
 * finally, `surface`; `fg` tries `onSurface`.
 *
 * @example
 * ```ts
 * resolveThemeColorPair(themes.light, "error");
 * // { bg: "#b3261e", fg: "#ffffff" }
 * resolveThemeColorPair(themes.light, "primary", true);
 * // { bg: <primary-container>, fg: <on-primary-container> }
 * ```
 */
export function resolveThemeColorPair(
  theme: object,
  color?: string,
  tonal = false,
): ThemeColorPair | null {
  if (!color) return null;

  const bgToken = tonal && TONAL_BASE.test(color) ? `${color}-container` : color;
  const fgToken = HAS_ON_PAIR.test(bgToken)
    ? `on-${bgToken}`
    : (FG_OVERRIDES[bgToken] ?? "on-surface");

  const bg =
    resolveThemeColor(theme, bgToken) ??
    (tonal ? resolveThemeColor(theme, color) : undefined) ??
    resolveThemeColor(theme, "surface");
  const fg = resolveThemeColor(theme, fgToken) ?? resolveThemeColor(theme, "onSurface");

  if (!bg || !fg) return null;
  return { bg, fg };
}