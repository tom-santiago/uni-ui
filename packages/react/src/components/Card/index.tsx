"use client";

import React, { useMemo, useCallback } from "react";
import { useId } from "react";
import styles from "./Card.module.css";
import type { DimensionProps } from "uni-ui-core";
import { getTypographyClass, getShapeClass } from "../../utils/sizeClasses";
import { resolveDimensionStyle } from "../../utils/dimension";
import { resolveM3ColorPair } from "../../utils/color";
import type { PaddingSizeNamesTypes } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/**
 * Card variants. M3 defines only Elevated, Filled, Tonal and
 * Outlined — the "text" variant does not exist in the specification.
 */
export type CardVariantNamesTypes = "elevated" | "filled" | "tonal" | "outlined";

/** CSS variable pair for the color pair, or an empty object if not applicable. */
function resolveCardColorVars(
  variant: CardVariantNamesTypes,
  color?: ColorNamesTypes,
): React.CSSProperties {
  if (variant !== "filled" && variant !== "tonal") return {};
  const pair = resolveM3ColorPair(color, variant === "tonal");
  return pair
    ? ({
        "--card-bg": pair.bg,
        "--card-fg": pair.fg,
        "--card-hover": pair.fg,
      } as React.CSSProperties)
    : {};
}

export interface CardProps {
  /** Visual variant. Default: `"filled"`. */
  variant?: CardVariantNamesTypes;
  /** Custom container dimensions. */
  dimension?: DimensionProps;
  /** Disables the card (removes interaction, keeps announced state). */
  disabled?: boolean;
  /** Title displayed at the top of the card as a heading. */
  title?: React.ReactNode;
  /** Heading level of the title. Default: `"h3"`. */
  titleAs?: HeadingTag;
  /** Card color in the `filled`/`tonal` variants (default `"primary"`). */
  color?: ColorNamesTypes;
  /** Spacing/radius/typography scale. Default: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
  /** Icon displayed on the left of the content (decorative: `aria-hidden`). */
  leftIcon?: React.ReactNode;
  /** Icon displayed on the right of the content (decorative: `aria-hidden`). */
  rightIcon?: React.ReactNode;
  /** Card content. */
  children?: React.ReactNode;
  /** Called when the card is clicked (only for interactive, non-disabled cards). */
  onClick?: (event?: React.MouseEvent<HTMLDivElement>) => void;
  className?: string;
}

export const Card: React.FC<CardProps> = React.memo(function Card({
  children,
  title,
  disabled = false,
  onClick,
  className = "",
  dimension,
  variant = "filled",
  color = "primary",
  padding = "extra_small",
  leftIcon,
  rightIcon,
  titleAs = "h3",
}) {
  const autoId = useId().replace(/:/g, "");
  const titleId = title ? `uni-card-title-${autoId}` : undefined;

  const typographyClass = getTypographyClass(padding);
  const shapeClass = getShapeClass(padding);

  const styleVars = useMemo<React.CSSProperties>(
    () => ({
      ...resolveDimensionStyle(dimension ?? {}),
      ...resolveCardColorVars(variant, color),
    }),
    [color, variant, dimension?.height, dimension?.width],
  );

  // Memo note: since `children` is a new JSX element on every parent
  // render, the memo bail-out only happens when the parent itself memoizes
  // children or re-renders with identical primitive props.
  const hasClick = Boolean(onClick);
  const interactive = hasClick && !disabled;

  const classes = useMemo(
    () =>
      [
        styles.container,
        interactive && styles.interactive,
        variant === "outlined" && styles.outlined,
        variant === "tonal" && styles.tonal,
        variant === "elevated" && styles.elevated,
        disabled && styles.disabled,
        // Global class from padding.css — defines --padding-y/--padding-x
        // consumed by the container (same pattern as Button).
        `padding-${padding}`,
        typographyClass,
        shapeClass,
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [padding, interactive, variant, disabled, typographyClass, shapeClass, className],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onClick?.();
      }
    },
    [onClick],
  );

  // The flex wrapper only exists when there are icons: cards without icons
  // pass children straight to the container, preserving block flows
  // (paragraphs, lists) without forcing a single line.
  const body =
    leftIcon || rightIcon ? (
      <div className={styles.content}>
        {leftIcon ? (
          <span className={styles.icon} aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        {children}
        {rightIcon ? (
          <span className={styles.icon} aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </div>
    ) : (
      children
    );

  const TitleTag: React.ElementType = titleAs;

  // Semantics of a clickable card: role="button" makes the inner content
  // presentational (the heading disappears from the accessibility tree) —
  // the tradeoff is covered by aria-labelledby pointing at the title,
  // which guarantees the button's accessible name.
  return (
    <div
      className={classes}
      style={styleVars}
      role={hasClick ? "button" : undefined}
      tabIndex={hasClick ? (disabled ? -1 : 0) : undefined}
      aria-disabled={disabled || undefined}
      aria-labelledby={hasClick ? titleId : undefined}
      onClick={interactive ? onClick : undefined}
      onKeyDown={interactive ? handleKeyDown : undefined}
    >
      {title ? (
        <TitleTag id={titleId} className={styles.cardTitle}>
          {title}
        </TitleTag>
      ) : null}
      {body}
    </div>
  );
});
