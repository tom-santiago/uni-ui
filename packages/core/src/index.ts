// ── Tema Material 3 (esquemas de cores) ─────────────────────
export { themes, defaultMaterialTheme, schemeToCssVars } from "./theme";
export type {
  ThemeName,
  MaterialColorScheme,
  MaterialThemeJson,
} from "./theme";

// ── Tokens de design (TS puro, web + RN) ─────────────────────
export {
  PADDING_TOKENS,
  getPadding,
  SHAPE_RADII,
  SHAPE_FULL_RADIUS,
  ELEVATION_LEVELS,
  getElevationShadow,
  getNativeShadowStyle,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  cubicBezierCss,
  TYPE_SCALE,
  getTypeStyle,
} from "./tokens";
export type {
  PaddingToken,
  ShapeNamesTypes,
  ElevationLevel,
  NativeShadowStyle,
  MotionDurationName,
  CubicBezier,
  MotionEasingName,
  TypeStyle,
  TypeRole,
} from "./tokens";

// ── Tipos compartilhados ─────────────────────────────────────
export type {
  BorderColorNamesTypes,
  BorderStylesNamesTypes,
  BorderAppearanceProps,
} from "./types/border";
export type { ColorNamesTypes, AccentColorNamesTypes } from "./types/color";
export type { DimensionProps } from "./types/dimension";
export type { PaddingSizeNamesTypes, PaddingValuesTypes } from "./types/padding";
export type {
  ShadowValuesTypes,
  ShadowPosition,
  ShadowNamesTypes,
  ShadowProps,
} from "./types/shadow";
export type { SizesNamesTypes } from "./types/sizes";
export type {
  TextColorNamesTypes,
  TextWeightNamesTypes,
  TextAppearanceProps,
} from "./types/text";
export type { ViewPosition } from "./types/view";