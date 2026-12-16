"use client";

import React from "react";
import styles from "./Text.module.css";

/**
 * Typography variants (inspired by Material UI Typography):
 * - h1–h6        — headings
 * - subtitle1/2  — subtitles
 * - body1/2      — body text
 * - caption      — small helper text
 * - button       — button label
 * - overline     — uppercase label
 */
export type TextVariant =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "subtitle1"
  | "subtitle2"
  | "body1"
  | "body2"
  | "caption"
  | "button"
  | "overline";

/**
 * Text colors — remap the theme color variable.
 * - `default`  — theme primary text color
 * - `muted`    — secondary / subdued text
 * - `inherit`  — inherits the parent element's color
 */
export type TextColor =
  | "default"
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "muted"
  | "inherit";

/** Text alignment. */
export type TextAlign = "left" | "center" | "right" | "justify";

/**
 * Grouped Text appearance configuration.
 */
export interface TextAppearance {
  /** Typography variant. Default: `"body1"`. */
  variant?: TextVariant;
  /** Text color. Default: `"default"`. */
  color?: TextColor;
  /** Alignment. Default: `"left"`. */
  align?: TextAlign;
}

export interface TextProps {
  /** Text content. */
  children?: React.ReactNode;
  /**
   * Grouped appearance configuration (variant, color, align).
   */
  appearance?: TextAppearance;
  /**
   * HTML element to render.
   * When absent, it is derived from the variant (e.g. `h1` -> `<h1>`, `body1` -> `<p>`).
   */
  component?: React.ElementType;
  /** Prevents the text from wrapping to multiple lines (applies ellipsis). */
  noWrap?: boolean;
  /** Adds bottom margin (gutter). */
  gutterBottom?: boolean;
  /** Renders as a block element (`display: block`). */
  displayBlock?: boolean;
  /** Extra CSS class. */
  className?: string;
}

/** Default HTML element for each variant. */
const DEFAULT_ELEMENT: Record<TextVariant, React.ElementType> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  subtitle1: "h6",
  subtitle2: "h6",
  body1: "p",
  body2: "p",
  caption: "p",
  button: "span",
  overline: "span",
};

/**
 * Text — text component with typography variants,
 * theme colors and alignment (inspired by Material UI Typography).
 *
 * @example
 * ```tsx
 * <Text appearance={{ variant: "h1" }}>Title</Text>
 * <Text appearance={{ variant: "body2", color: "muted" }}>Helper text</Text>
 * <Text appearance={{ variant: "overline", color: "primary" }}>LABEL</Text>
 * <Text component="span" appearance={{ variant: "button" }}>Button label</Text>
 * ```
 */
export const Text: React.FC<TextProps> = ({
  children,
  appearance = { variant: "body1", color: "default", align: "left" },
  component,
  noWrap = false,
  gutterBottom = false,
  displayBlock = false,
  className = "",
}) => {
  const variant = appearance?.variant ?? "body1";
  const color = appearance?.color ?? "default";
  const align = appearance?.align ?? "left";

  const classes = [
    styles["uni-text"],
    styles[`uni-text-${variant}`],
    styles[`uni-text-${color}`],
    styles[`uni-text-align-${align}`],
    noWrap ? styles["uni-text-nowrap"] : "",
    gutterBottom ? styles["uni-text-gutter-bottom"] : "",
    displayBlock ? styles["uni-text-display-block"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const Tag = component ?? DEFAULT_ELEMENT[variant];

  return <Tag className={classes}>{children}</Tag>;
};
