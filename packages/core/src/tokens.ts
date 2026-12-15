import type { PaddingSizeNamesTypes } from "./types/padding";

/**
 * Tokens de design em TypeScript puro (sem DOM, sem CSS).
 *
 * Estes valores espelham exatamente o que existe em `src/styles/css/`
 * (padding, elevation, shapeRadius, motion, typography), mas em um formato
 * consumível por QUALQUER plataforma — web, React Native ou Node.
 *
 * - Nas cores, quem já cumpre esse papel é `theme.ts` (esquemas hex) —
 *   aqui ficam apenas os tokens NÃO-cor.
 * - O `ThemeProvider` continua sendo web-only (escreve CSS vars no DOM);
 *   em RN, consuma `themes["light"]` / `tokens` diretamente.
 */

// ── Padding ────────────────────────────────────────────────────
// Espelha `css/padding.css` (--<size>-padding-y/x).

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
 * Retorna o padding como `[y, x]` (ordem de `StyleSheet` do RN /
 * shorthand de padding), pronto para uso direto.
 */
export function getPadding(size: PaddingSizeNamesTypes): [number, number] {
  const token = PADDING_TOKENS[size];
  return [token.y, token.x];
}

// ── Shape (raio de borda) ──────────────────────────────────────
// Espelha `css/shapeRadius.css`.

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

/** Borda totalmente arredondada (pílula/círculo). */
export const SHAPE_FULL_RADIUS = 9999;

// ── Elevação ───────────────────────────────────────────────────
// Espelha `css/elevation.css` (Material 3 elevation levels 0–5).
//
// Cada nível tem duas sombras: "key" (opacidade 30%) e "ambient" (15%).
// - Web: use `getElevationShadow(level)` (mesma string do CSS).
// - Android: `elevation` nativa.
// - iOS/RN: uma única sombra por view — use `getNativeShadowStyle(level)`.

export type ElevationLevel = 0 | 1 | 2 | 3 | 4 | 5;

interface M3ElevationShadow {
  x: number;
  y: number;
  blur: number;
  spread: number;
  opacity: number; // 0.30 (key) ou 0.15 (ambient)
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
 * `box-shadow` de cada nível, idêntico ao de `css/elevation.css`
 * (usa `--md-sys-color-shadow` já resolvido pelo tema).
 * `0` retorna `"none"`.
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
 * Estilo de sombra único para plataformas que só suportam UMA sombra
 * (iOS / React Native). Usa a sombra "ambient" como aproximação suave.
 *
 * Obs.: RN não tem `spread`; o `shadowRadius` aqui é uma aproximação
 * `(blur + spread) / 2`, suficiente para o visual M3.
 */
export interface NativeShadowStyle {
  shadowColor: string;
  shadowOpacity: number;
  shadowOffset: { width: number; height: number };
  shadowRadius: number;
  elevation: number; // Android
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
// Espelha `css/motion.css`.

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

/** Curve como `[x0, y0, x1, y1]` (formato `Bezier` do Animated do RN). */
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

/** Converte uma curve para string CSS (`cubic-bezier(...)`). Web only. */
export function cubicBezierCss(easing: CubicBezier): string {
  return `cubic-bezier(${easing.join(", ")})`;
}

// ── Tipografia ─────────────────────────────────────────────────
// Espelha `css/typography.css` (roles da escala tipográfica M3).
// Valores em px; `fontFamily` NÃO é incluído — a lib não empacota fontes,
// cada app aplica a sua (em RN, via `TextStyle.fontFamily`).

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
 * Retorna o role tipográfico como objeto pronto para `TextStyle` do RN
 * (com `fontFamily` opcional do app). Web: os mesmos números alimentam
 * as CSS vars — ver `css/typography.css`.
 */
export function getTypeStyle(
  role: TypeRole,
  fontFamily?: string,
): TypeStyle & { fontFamily?: string } {
  const base = TYPE_SCALE[role];
  return fontFamily ? { ...base, fontFamily } : { ...base };
}