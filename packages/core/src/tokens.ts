import type { PaddingSizeNamesTypes } from "./types/padding";

/**
 * Design tokens as plain TypeScript (no DOM, no CSS).
 *
 * These values mirror exactly what lives in `src/styles/css/`
 * (padding, elevation, shapeRadius, motion, typography), but in a format
 * consumable by ANY platform — web, React Native or Node.
 *
 * - For colors, that role is already covered by `theme.ts` (hex schemes) —
 *   this file only holds NON-color tokens.
 * - `ThemeProvider` remains web-only (writes CSS vars to the DOM);
 *   in RN, consume `themes["light"]` / `tokens` directly.
 */

// ── Padding ────────────────────────────────────────────────────
// Mirrors `css/padding.css` (--<size>-padding-y/x).

export interface PaddingToken {
  x: number;
  y: number;
}

export const PADDING_TOKENS: Record<PaddingSizeNamesTypes, PaddingToken> = {
  extra_small: { x: 12, y: 10 },
  small: { x: 16, y: 14 },
  medium: { x: 24, y: 22 },
  large: { x: 48, y: 38 },
  extra_large: { x: 64, y: 54 },
};

/**
 * Returns padding as `[y, x]` (RN `StyleSheet` order / padding shorthand),
 * ready for direct use.
 */
export function getPadding(size: PaddingSizeNamesTypes): [number, number] {
  const token = PADDING_TOKENS[size];
  return [token.y, token.x];
}

// ── Shape (corner radius) ──────────────────────────────────────
// Mirrors `css/shapeRadius.css`.

export type ShapeNamesTypes =
  | "none"
  | "extra_small"
  | "small"
  | "medium"
  | "large"
  | "extra_large";

export const SHAPE_RADII: Record<ShapeNamesTypes, number> = {
  none: 0,
  extra_small: 4,
  small: 8,
  medium: 12,
  large: 16,
  extra_large: 28,
};

/** Fully rounded border (pill/circle). */
export const SHAPE_FULL_RADIUS = 9999;

// ── Elevation ──────────────────────────────────────────────────
// Mirrors `css/elevation.css` (Material 3 elevation levels 0–5).
//
// Each level has two shadows: "key" (30% opacity) and "ambient" (15%).
// - Web: use `getElevationShadow(level)` (same string as the CSS).
// - Android: native `elevation`.
// - iOS/RN: a single shadow per view — use `getNativeShadowStyle(level)`.

export type ElevationLevel = 0 | 1 | 2 | 3 | 4 | 5;

interface M3ElevationShadow {
  x: number;
  y: number;
  blur: number;
  spread: number;
  opacity: number; // 0.30 (key) or 0.15 (ambient)
}

interface M3ElevationLevel {
  android: number;
  key: M3ElevationShadow | null;
  ambient: M3ElevationShadow | null;
}

export const ELEVATION_LEVELS: Record<ElevationLevel, M3ElevationLevel> = {
  0: { android: 0, key: null, ambient: null },
  1: {
    android: 1,
    key: { x: 0, y: 1, blur: 2, spread: 0, opacity: 0.3 },
    ambient: { x: 0, y: 1, blur: 3, spread: 1, opacity: 0.15 },
  },
  2: {
    android: 3,
    key: { x: 0, y: 1, blur: 2, spread: 0, opacity: 0.3 },
    ambient: { x: 0, y: 2, blur: 6, spread: 2, opacity: 0.15 },
  },
  3: {
    android: 6,
    key: { x: 0, y: 1, blur: 3, spread: 0, opacity: 0.3 },
    ambient: { x: 0, y: 4, blur: 8, spread: 3, opacity: 0.15 },
  },
  4: {
    android: 8,
    key: { x: 0, y: 2, blur: 3, spread: 0, opacity: 0.3 },
    ambient: { x: 0, y: 6, blur: 10, spread: 4, opacity: 0.15 },
  },
  5: {
    android: 12,
    key: { x: 0, y: 4, blur: 4, spread: 0, opacity: 0.3 },
    ambient: { x: 0, y: 8, blur: 12, spread: 6, opacity: 0.15 },
  },
};

/**
 * `box-shadow` for each level, identical to `css/elevation.css`
 * (uses `--md-sys-color-shadow` already resolved by the theme).
 * `0` returns `"none"`.
 */
export function getElevationShadow(level: ElevationLevel): string {
  const entry = ELEVATION_LEVELS[level];
  if (!entry.key || !entry.ambient) return "none";

  const mix = (shadow: M3ElevationShadow) =>
    `${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.spread}px ` +
    `color-mix(in srgb, var(--md-sys-color-shadow) ${
      shadow.opacity * 100
    }%, transparent)`;

  return `${mix(entry.key)}, ${mix(entry.ambient)}`;
}

/**
 * Single-shadow style for platforms that only support ONE shadow
 * (iOS / React Native). Uses the "ambient" shadow as a soft approximation.
 *
 * Note: RN has no `spread`; `shadowRadius` here is approximated as
 * `(blur + spread) / 2`, good enough for the M3 look.
 */
export interface NativeShadowStyle {
  shadowColor: string;
  shadowOpacity: number;
  shadowOffset: { width: number; height: number };
  shadowRadius: number;
  elevation: number; // Android only
}

export function getNativeShadowStyle(
  level: ElevationLevel,
  shadowColor: string,
): NativeShadowStyle {
  const entry = ELEVATION_LEVELS[level];
  const shadow = entry.ambient ?? entry.key;

  return {
    shadowColor,
    shadowOpacity: shadow?.opacity ?? 0,
    shadowOffset: {
      width: shadow?.x ?? 0,
      height: shadow?.y ?? 0,
    },
    shadowRadius: shadow ? (shadow.blur + shadow.spread) / 2 : 0,
    elevation: entry.android,
  };
}

// ── Motion ─────────────────────────────────────────────────────
// Mirrors `css/motion.css`.

export const MOTION_DURATIONS = {
  50: 50,
  100: 100,
  150: 150,
  200: 200,
  250: 250,
  300: 300,
  350: 350,
  400: 400,
  450: 450,
  500: 500,
  550: 550,
  600: 600,
  700: 700,
  800: 800,
  900: 900,
  1000: 1000,
} as const;

export type MotionDurationName = keyof typeof MOTION_DURATIONS;

/** Curve as `[x0, y0, x1, y1]` (RN Animated `Bezier` format). */
export type CubicBezier = [number, number, number, number];

export const MOTION_EASINGS = {
  emphasizedDecelerate: [0.05, 0.7, 0.1, 1] as CubicBezier,
  emphasizedAccelerate: [0.3, 0, 0.8, 0.15] as CubicBezier,
  standardDecelerate: [0, 0, 0, 1] as CubicBezier,
  standardAccelerate: [0.3, 0, 1, 1] as CubicBezier,
  standard: [0.2, 0, 0, 1] as CubicBezier,
  linear: [0, 0, 1, 1] as CubicBezier,
};

export type MotionEasingName = keyof typeof MOTION_EASINGS;

/** Converts a curve to a CSS string (`cubic-bezier(...)`). Web only. */
export function cubicBezierCss(easing: CubicBezier): string {
  return `cubic-bezier(${easing.join(", ")})`;
}

// ── Typography ─────────────────────────────────────────────────
// Mirrors `css/typography.css` (roles of the M3 type scale).
// Values in px; `fontFamily` is NOT included — the library does not bundle
// fonts; each app applies its own (in RN, via `TextStyle.fontFamily`).

export interface TypeStyle {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontWeight: number;
}

export const TYPE_SCALE = {
  "label-small": { fontSize: 11, lineHeight: 16, letterSpacing: 0.5, fontWeight: 500 },
  "label-medium": { fontSize: 12, lineHeight: 16, letterSpacing: 0.5, fontWeight: 500 },
  "label-large": { fontSize: 14, lineHeight: 20, letterSpacing: 0.1, fontWeight: 500 },
  "body-small": { fontSize: 12, lineHeight: 16, letterSpacing: 0.4, fontWeight: 400 },
  "body-medium": { fontSize: 14, lineHeight: 20, letterSpacing: 0.25, fontWeight: 400 },
  "body-large": { fontSize: 16, lineHeight: 24, letterSpacing: 0.5, fontWeight: 400 },
  "title-small": { fontSize: 14, lineHeight: 20, letterSpacing: 0.1, fontWeight: 500 },
  "title-medium": { fontSize: 16, lineHeight: 24, letterSpacing: 0.15, fontWeight: 500 },
  "title-large": { fontSize: 22, lineHeight: 28, letterSpacing: 0, fontWeight: 400 },
  "headline-small": { fontSize: 24, lineHeight: 32, letterSpacing: 0, fontWeight: 400 },
  "headline-medium": { fontSize: 28, lineHeight: 36, letterSpacing: 0, fontWeight: 400 },
  "headline-large": { fontSize: 32, lineHeight: 40, letterSpacing: 0, fontWeight: 400 },
  "display-small": { fontSize: 36, lineHeight: 44, letterSpacing: 0, fontWeight: 400 },
  "display-medium": { fontSize: 45, lineHeight: 52, letterSpacing: 0, fontWeight: 400 },
  "display-large": { fontSize: 57, lineHeight: 64, letterSpacing: -0.25, fontWeight: 400 },
} satisfies Record<string, TypeStyle>;

export type TypeRole = keyof typeof TYPE_SCALE;

/**
 * Returns the type role as an object ready for RN `TextStyle`
 * (with the app's optional `fontFamily`). Web: the same numbers feed the
 * CSS vars — see `css/typography.css`.
 */
export function getTypeStyle(
  role: TypeRole,
  fontFamily?: string,
): TypeStyle & { fontFamily?: string } {
  const base = TYPE_SCALE[role];
  return fontFamily ? { ...base, fontFamily } : { ...base };
}