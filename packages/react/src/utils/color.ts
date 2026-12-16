import type { ColorNamesTypes } from "uni-ui-core";

/** Resolved contrast color pair for an M3 token (CSS references). */
export interface M3ColorPair {
  /** Background color — `var(--md-sys-color-*)` reference. */
  bg: string;
  /** Contrast color (text/icon) — `var(--md-sys-color-*)` reference. */
  fg: string;
}

/**
 * Tokens with an official M3 `on-*` pair: the four highlight families
 * (with `-container` and `-fixed` suffixes) and `background`.
 */
export const HAS_ON_PAIR = /^(primary|secondary|tertiary|error)(-container|-fixed)?$/;

/** Tonal pair base: the tonal variant uses the `-container` token. */
const TONAL_BASE = /^(primary|secondary|tertiary|error)$/;

/**
 * Contrasts that do not follow the `on-*` convention. The remaining
 * neutral tokens (surface, outline, inverse...) fall back to `on-surface`
 * as the default contrast — works in both themes.
 */
const FG_OVERRIDES: Partial<Record<ColorNamesTypes, string>> = {
  "surface-tint": "on-primary",
  "inverse-surface": "inverse-on-surface",
};

/**
 * Resolves an M3 token (`ColorNamesTypes`) to the official contrast pair:
 * `{ bg, fg }` with `var(--md-sys-color-*)` references ready for CSS.
 *
 * Works for any token in the M3 baseline: the `on-<token>` convention is
 * used when it exists (primary/secondary/tertiary/error and derivatives,
 * background); otherwise the contrast falls back to `on-surface`.
 *
 * @param color Theme token (e.g. `"primary"`, `"surface-variant"`).
 * @param tonal When `true`, uses the `-container` token as background
 * (e.g. `primary` -> `primary-container`), as in the tonal variant.
 * @returns The CSS variable pair, or `null` if `color` is not provided.
 *
 * @example
 * ```ts
 * resolveM3ColorPair("error");            // { bg: "var(--md-sys-color-error)", fg: "var(--md-sys-color-on-error)" }
 * resolveM3ColorPair("primary", true);    // { bg: "var(--md-sys-color-primary-container)", fg: "var(--md-sys-color-on-primary-container)" }
 * resolveM3ColorPair("surface-variant");  // { bg: "var(--md-sys-color-surface-variant)", fg: "var(--md-sys-color-on-surface)" }
 * ```
 */
export function resolveM3ColorPair(
  color?: ColorNamesTypes,
  tonal = false,
): M3ColorPair | null {
  if (!color) return null;

  // Background: tonal base becomes the corresponding -container token
  const bg: string =
    tonal && TONAL_BASE.test(color) ? `${color}-container` : color;

  const fg = HAS_ON_PAIR.test(bg) ? `on-${bg}` : (FG_OVERRIDES[bg as ColorNamesTypes] ?? "on-surface");

  return {
    bg: `var(--md-sys-color-${bg})`,
    fg: `var(--md-sys-color-${fg})`,
  };
}