import type { CSSProperties } from "react";
import type { DimensionProps } from "uni-ui-core";

/**
 * Resolves `DimensionProps` into a React style object with `height` and `width`.
 * `undefined`/`null` properties are omitted.
 *
 * @example
 * ```tsx
 * const styleVars: React.CSSProperties = {
 *   ...resolveDimensionStyle(dimensionResolved),
 * };
 * ```
 */
export function resolveDimensionStyle(
  dimension: DimensionProps,
): CSSProperties {
  const style: CSSProperties = {};
  if (dimension.height != null) style.height = dimension.height;
  if (dimension.width != null) {
    // Numeric width (px) capped to the available space
    // (fluid on narrow screens);
    // strings ("100%", "50vh"...) pass through unchanged
    style.width =
      typeof dimension.width === "number"
        ? `min(${dimension.width}px, 100%)`
        : dimension.width;
  }
  // Limits pass through as-is (numbers become px in React/RN; strings stay raw).
  // Note (RN portability): the numeric `width` above diverges from RN — on web
  // it is fluid (min(Npx, 100%)) while in RN it would be fixed; min/max are
  // faithful on both platforms.
  if (dimension.minWidth != null) style.minWidth = dimension.minWidth;
  if (dimension.maxWidth != null) style.maxWidth = dimension.maxWidth;
  if (dimension.minHeight != null) style.minHeight = dimension.minHeight;
  if (dimension.maxHeight != null) style.maxHeight = dimension.maxHeight;
  return style;
}
