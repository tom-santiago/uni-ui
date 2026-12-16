"use client";

import React from "react";
import styles from "./Divider.module.css";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";
import type { ColorNamesTypes } from "uni-ui-core";
import type { PaddingSizeNamesTypes } from "uni-ui-core";

/**
 * Divider orientation (Material 3):
 * - `horizontal` — horizontal line (default)
 * - `vertical`   — vertical line
 */
export type DividerOrientation = "horizontal" | "vertical";

/**
 * Width variant (Material 3):
 * - `full`        — takes 100% of the width
 * - `inset`       — 16px left margin (default in lists)
 * - `middle-inset`— 16px margins on both sides
 */
export type DividerWidth = "full" | "inset" | "middle-inset";

export interface DividerProps {
  /**
   * Element dimensions. With `orientation="horizontal"` the line
   * thickness is controlled by `thickness` — use `dimension.height` only
   * if you deliberately want to override it.
   */
  dimension?: DimensionProps;
  /** Line color (M3 token). Default: `undefined` (outline-variant). */
  color?: ColorNamesTypes;
  /** Orientation. Default: `"horizontal"`. */
  orientation?: DividerOrientation;
  /** Width variant. Default: `"full"`. */
  width?: DividerWidth;
  /**
   * Line thickness in px. Default: `1` (M3 spec: 1dp).
   * Library extension — the spec defines a fixed thickness; values < 1
   * are normalized to 1.
   */
  thickness?: number;
  /** Breathing-space scale around the line. Default: `"extra_small"` (10px). */
  padding?: PaddingSizeNamesTypes;

  /** Additional CSS class. */
  className?: string;
}

/**
 * Divider — thin line that groups content in lists or containers
 * (Material 3).
 *
 * Supports horizontal and vertical orientation, three width variants
 * (`full`, `inset`, `middle-inset`) and accent colors.
 *
 * Decorative by default (`aria-hidden`): visual separation needs no
 * extra semantics; "significant" separators should live in a context
 * that already announces them (e.g. lists).
 *
 * @example
 * ```tsx
 * <Divider />
 * <Divider orientation="vertical" />
 * <Divider width="inset" color="primary" />
 * ```
 */
export const Divider = React.memo(function Divider({
  dimension,
  color,
  orientation = "horizontal",
  width = "full",
  thickness = 1,
  padding = "extra_small",
  className,
}: DividerProps) {
  // Same scale as Button/Card: the global `padding-*` class defines
  // --padding-y/--padding-x, consumed by the CSS as the line's breathing space.
  const classes = [
    styles.divider,
    styles[orientation],
    styles[width],
    `padding-${padding}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const styleVars = {
    ...resolveDimensionStyle(dimension ?? {}),
    // Only injects the var when it deviates from the default (1px from CSS).
    ...(thickness !== 1
      ? { "--divider-thickness": `${Math.max(1, thickness)}px` }
      : {}),
    // Any M3 token works as a color: resolves straight to the theme
    // variable (same CSS-vars color pattern as Button/Card).
    ...(color ? { "--divider-color": `var(--md-sys-color-${color})` } : {}),
  } as React.CSSProperties;

  return <hr className={classes} style={styleVars} aria-hidden="true" />;
});