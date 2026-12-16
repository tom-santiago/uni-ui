"use client";

import React from "react";
import styles from "./Space.module.css";

/**
 * Space value accepted by the component.
 * - `number`: interpreted as pixels (e.g. `16` -> `16px`).
 * - `string`: interpreted as a flex value (e.g. `"1"`, `"1 1 0"`, `"1fr"`).
 */
export type SpaceValue = number | string;

/**
 * Named colors available to visualize the occupied space.
 * Any CSS color value can also be passed (e.g. `"#ff00aa"`).
 */
export type SpaceColor =
  | "red"
  | "blue"
  | "yellow"
  | "green"
  | "violet"
  | "orange"
  | "pink"
  | "cyan"
  | "gray"
  | (string & {});

/**
 * Named colors -> CSS values.
 * Used only to visualize the spacer size (background-color).
 */
const SPACE_COLORS: Record<string, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  yellow: "#eab308",
  green: "#22c55e",
  violet: "#8b5cf6",
  orange: "#f97316",
  pink: "#ec4899",
  cyan: "#06b6d4",
  gray: "#9ca3af",
};

/**
 * Grouped spacer dimensions (height and width in pixels).
 */
export interface SpaceSize {
  height?: number;
  width?: number;
}

export interface SpaceProps {
  /**
   * Spacer dimensions (height and width in pixels).
   * The value `0` is respected (occupies zero height/width).
   */
  size?: SpaceSize;
  /**
   * Background color to visualize the space size (optional).
   * Accepts named colors (`"red"`, `"blue"`, `"yellow"`, `"green"`,
   * `"violet"`, `"orange"`, `"pink"`, `"cyan"`, `"gray"`) or any
   * CSS color value (e.g. `"#ff00aa"`). When absent, the spacer stays
   * invisible.
   */
  color?: SpaceColor;
  /** Additional CSS class applied to the spacer. */
  className?: string;
  flex?: number;
}
export const Space: React.FC<SpaceProps> = ({
  size,
  color,
  className,
  flex,
}) => {
  const height = size?.height;
  const width = size?.width;

  const style: React.CSSProperties = {};

  // Background color (optional): named colors resolved via the map,
  // otherwise the provided CSS value is used directly.
  if (color !== undefined) {
    style.backgroundColor = SPACE_COLORS[color] ?? color;
  }

  // `!= null` comparison so the value 0 is respected
  // (e.g. `<Space height={0} />` takes zero height).
  if (flex != null) style.flex = flex;
  if (height != null) style.height = `${height}px`;
  if (width != null) style.width = `${width}px`;

  // With `color` defined, guarantees visibility: each undefined dimension
  // gets a 4px floor so the spacer shows up.
  if (color !== undefined) {
    if (width == null) style.minWidth = "4px";
    if (height == null) style.minHeight = "4px";
  }

  const classes = [styles["uni-space"], className].filter(Boolean).join(" ");

  return <div className={classes} style={style} aria-hidden="true" />;
};
