"use client";

import type { ReactNode } from "react";

/**
 * Base properties shared by all library icons.
 *
 * Same value semantics on web and React Native (`number` = px),
 * following View's `DimensionProps` pattern.
 */
export interface IconProps {
  /** Icon size (width and height). Number = px or CSS string. Default: 24. */
  size?: number | string;
  /** Icon color (outline stroke or solid fill). Default: "currentColor". */
  color?: string;
  /** Additional CSS class. */
  className?: string;
  /**
   * Accessible label: when provided, the icon becomes informative
   * (`role="img"` + `<title>`); without it, it is decorative (`aria-hidden`).
   */
  title?: string;
}

/** Props for outline (stroke) icons — most of the library. */
export interface StrokeIconProps extends IconProps {
  /** Stroke width. Default: 2. */
  strokeWidth?: number;
}

/** Visual variants for an icon that has a filled/outline pair in M3. */
export type IconVisualVariant = "solid" | "outline";

/**
 * Props for "bivalent" icons: accept `variant` to choose between the
 * filled glyph ("solid", M3 default) and the outline ("outline").
 * E.g. `<FavoriteIcon variant="outline" />`.
 */
export interface VariantIconProps extends IconProps {
  /** "solid" (filled, default) or "outline" (outline only). */
  variant?: IconVisualVariant;
}

interface BaseSvgProps extends IconProps {
  /**
   * "outline" = stroke drawing; "solid" = fill.
   * Default: "outline".
   */
  variant?: "outline" | "solid";
  strokeWidth?: number;
  children: ReactNode;
}

/**
 * SVG base for all icons — web wrapper.
 *
 * React Native: the `<svg>` element does not exist in RN and SVG cannot be
 * rendered without a native layer. To port the library without depending on
 * that, this is the ONLY swap point: in an RN environment, re-implement
 * `BaseSvg` (e.g. with converted paths) — all icons stay exactly the same.
 */
export function BaseSvg({
  size = 24,
  color = "currentColor",
  className,
  title,
  variant = "outline",
  strokeWidth = 2,
  children,
}: BaseSvgProps) {
  const solid = variant === "solid";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className || undefined}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      {...(solid
        ? { fill: color }
        : {
            fill: "none",
            stroke: color,
            strokeWidth,
            strokeLinecap: "round" as const,
            strokeLinejoin: "round" as const,
          })}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}