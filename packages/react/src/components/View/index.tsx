"use client";

import React from "react";
import styles from "./View.module.css";
import type { ViewPosition } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { PaddingValuesTypes } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

export type ViewDirection = "row" | "column";

export interface ViewProps {
  children: React.ReactNode;
  /**
   * Main axis direction (default: `column`, same as React Native).
   * - `column`: children stack top to bottom; `flex` divides HEIGHT.
   * - `row`: children sit side by side; `flex` divides WIDTH.
   */
  direction?: ViewDirection;
  /**
   * Proportion of space this View takes on the PARENT's main axis
   * (React Native model: `flex: N` = `flex-grow: N; flex-shrink: 1; flex-basis: 0%`).
   * E.g.: `flex={1}` fills the available space; `flex={0.2}` takes 0.2 parts;
   * `flex={0}` only shrinks (never grows).
   * The parent must have a defined size (e.g. `flex={1}` or
   * `dimension={{ height }}`) for the space to exist — as in React Native.
   */
  flex?: number;
  /**
   * Ability to shrink when space is tight (web default: 1; in RN the
   * default is also 1 via `flex`). Use `flexShrink={0}` to never shrink.
   * Only takes effect when `flex` is defined.
   */
  flexShrink?: number;
  /**
   * Base size on the main axis before growing/shrinking (number = px).
   * Only takes effect when `flex` is defined. In the RN port, ignore this
   * prop (RN defines the basis internally via `flex`).
   */
  flexBasis?: number;
  /** Space (px) between children. */
  gap?: number;
  /** When `true`, children wrap to the next line when they do not fit. */
  wrap?: boolean;
  /**
   * Background color (theme name). Useful in development to "see" the
   * container bounds; in production Views usually stay transparent
   * (default) and this prop is unused.
   */
  color?: ColorNamesTypes;
  /**
   * Alignment of children in absolute terms:
   * - `vertical`: alignment on the vertical axis (top/center/bottom).
   * - `horizontal`: alignment on the horizontal axis (left/center/right).
   * The mapping to `justify-content`/`align-items` depends on `direction`.
   */
  position?: ViewPosition;
  /**
   * Vertical padding (top/bottom) in px. Deliberate exception to the
   * library scale: View follows the React Native numeric model
   * (`paddingVertical`).
   */
  paddingVertical?: PaddingValuesTypes;
  /** Horizontal padding (left/right) in px (same RN exception). */
  paddingHorizontal?: PaddingValuesTypes;
  /**
   * View dimensions (number = px, or string like "100%"/"50vh"), including
   * `minWidth/maxWidth/minHeight/maxHeight` limits (same names as RN).
   * Known divergence in the RN port: numeric `width` is fluid on web
   * (`min(Npx, 100%)`) and would be fixed in RN; `min*`/`max*` are
   * faithful on both.
   */
  dimension?: DimensionProps;
  className?: string;
}

// Absolute value -> CSS keyword, per axis (independent of direction).
// `Record<string, ...>` instead of literal keys: `main`/`cross` have the union
// of the 6 values (TS does not narrow by `direction`), so restricting the
// keys would create an indexing error at unreachable runtime.
type AlignKeyword = Record<string, string>;

const MAIN_ALIGN: AlignKeyword = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
};
const CROSS_ALIGN: AlignKeyword = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};

/**
 * View — unified layout component, equivalent to React Native's `<View>`.
 *
 * `flex` follows the React Native model: it divides the parent's main-axis
 * space (width in `row`, height in `column`). Alignments and paddings are
 * applied via local CSS variables
 * (`--view-justify/--view-align/--view-py/--view-px`), without relying on
 * global classes.
 *
 * @example
 * ```tsx
 * // Sections with padding and spacing between children
 * <View direction="column" gap={16} paddingHorizontal={24} paddingVertical={16}>
 *   <Button label="Save" />
 *   <Button label="Cancel" />
 * </View>
 *
 * // Parent with defined size (flex: 1 fills the screen, as in RN)
 * <View direction="column" flex={1}>
 *   <View flex={1} gap={8} wrap>Children that wrap to next line</View>
 * </View>
 * ```
 */
// Note about React.memo: `children` is a new reference on every parent
// render, so memo only helps when the View's own subtree is stable (e.g.
// memoized lists). The real gain is in the useMemos below, which avoid
// re-diffing the `style` object when primitive props do not change.
export const View = React.memo(function View({
  children,
  direction = "column",
  flex,
  flexShrink,
  flexBasis,
  gap,
  color,
  position,
  paddingVertical,
  paddingHorizontal,
  wrap,
  dimension,
  className,
}: ViewProps) {
  // In `column`, the main axis is vertical (justify) and the cross axis is
  // horizontal (align); in `row`, the opposite.
  const main = direction === "column" ? position?.vertical : position?.horizontal;
  const cross = direction === "column" ? position?.horizontal : position?.vertical;

  const classes = React.useMemo(
    () =>
      [
        styles.container,
        direction === "row" ? styles.row : styles.column,
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [direction, className],
  );

  // Deps on primitives (not the `dimension` object): callers create
  // `dimension={{...}}` inline on every render and the style memo needs
  // to survive that.
  const { width, height, minWidth, maxWidth, minHeight, maxHeight } =
    dimension ?? {};
  const inlineStyle = React.useMemo(
    () =>
      ({
        ...resolveDimensionStyle({
          width,
          height,
          minWidth,
          maxWidth,
          minHeight,
          maxHeight,
        }),
        // !== undefined preserves gap={0}/flex={0} (valid, falsy values).
        ...(gap !== undefined ? { gap: `${gap}px` } : {}),
        // wrap false injects nothing — `nowrap` is already the CSS default.
        ...(wrap ? { flexWrap: "wrap" } : {}),
        ...(flex !== undefined ? { flex } : {}),
        ...(flexShrink !== undefined
          ? { flexShrink: flex !== undefined ? flexShrink : 1 }
          : {}),
        ...(flexBasis !== undefined
          ? { flexBasis: `${flexBasis}px` }
          : {}),
        // Variables ALWAYS defined on this node: CSS variables are
        // inherited, so omitting one (e.g. a View without paddingVertical
        // inside a parent with --view-px: 24) would "leak" the value and
        // apply it as this container's and all its descendants' own
        // padding/style.
        "--view-bg":
          color !== undefined ? `var(--md-sys-color-${color})` : "transparent",
        "--view-py":
          paddingVertical !== undefined ? `${paddingVertical}px` : "0",
        "--view-px":
          paddingHorizontal !== undefined ? `${paddingHorizontal}px` : "0",
        "--view-justify": main !== undefined ? MAIN_ALIGN[main] : "flex-start",
        "--view-align": cross !== undefined ? CROSS_ALIGN[cross] : "stretch",
      }) as React.CSSProperties,
    [width, height, minWidth, maxWidth, minHeight, maxHeight, gap, flex, flexShrink, flexBasis, wrap, color, paddingVertical, paddingHorizontal, main, cross],
  );

  return (
    <div className={classes} style={inlineStyle}>
      {children}
    </div>
  );
});

