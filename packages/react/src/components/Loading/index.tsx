"use client";

import React from "react";
import styles from "./Loading.module.css";

/**
 * Loading - loading indicator.
 *
 * Available animation types:
 * - `spinner` (default): the classic spinning circle trying to close
 *   (a partial arc rotating).
 * - `dots`: three dots pulsing in sequence.
 * - `bars`: three vertical bars pulsing in sequence.
 * - `ring`: a ring with two arcs spinning at different speeds.
 * - `pulse`: a circle pulsing (growing and shrinking).
 */
export type LoadingType = "spinner" | "dots" | "bars" | "ring" | "pulse";
export type LoadingSize = "small" | "medium" | "large";
export type LoadingColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "error"
  | "warning"
  | "info"
  | "success";

export interface LoadingOverlayConfig {
  /** Overlay background color. Default: theme background color. */
  color?: string;
  /** Background opacity (0 to 1). Default: 0.7. */
  opacity?: number;
}

export interface LoadingSolidConfig {
  /** Solid background color. Default: theme background color. */
  color?: string;
}

export interface LoadingProps {
  /** Animation type. Default: "spinner". */
  type?: LoadingType;
  /** Indicator size. Default: "medium". */
  size?: LoadingSize;
  /** Accent color. Default: "primary". */
  color?: LoadingColor;
  /** Optional text shown next to the indicator. */
  label?: string;
  /**
   * When `true`, the indicator fills the whole screen with a
   * semi-transparent background (overlay).
   *
   * Also accepts an object to customize the background color and
   * opacity: `{ color?: string; opacity?: number }`.
   * Default: `false`.
   *
   * Note: when `overlay` and `solid` are combined, `solid` wins
   * (the solid background replaces the semi-transparent one).
   */
  overlay?: boolean | LoadingOverlayConfig;
  /**
   * When `true`, the indicator fills the whole screen with a solid
   * (opaque) background, completely hiding the background content.
   *
   * Also accepts an object to customize the background color:
   * `{ color?: string }`.
   * Default: `false`.
   */
  solid?: boolean | LoadingSolidConfig;
  /** Extra CSS class applied to the root element. */
  className?: string;
}

export const Loading: React.FC<LoadingProps> = ({
  type = "spinner",
  size = "medium",
  color = "primary",
  label,
  overlay = false,
  solid = false,
  className = "",
}) => {
  const isSolid = solid === true || typeof solid === "object";
  // Defined precedence: with `solid`, the overlay mode is ignored.
  const isOverlay = !isSolid && (overlay === true || typeof overlay === "object");

  const rootClasses = [
    styles["uni-loading"],
    styles[`uni-loading-${size}`],
    styles[`uni-loading-${color}`],
    isOverlay ? styles["uni-loading-overlay"] : "",
    isSolid ? styles["uni-loading-solid"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Configurable colors for the overlay/solid modes (via inline CSS vars).
  const style = {} as React.CSSProperties & Record<string, string>;
  if (isOverlay && typeof overlay === "object") {
    if (overlay.color) style["--loading-overlay-color"] = overlay.color;
    if (overlay.opacity != null)
      style["--loading-overlay-opacity"] = String(overlay.opacity);
  }
  if (isSolid && typeof solid === "object") {
    if (solid.color) style["--loading-solid-color"] = solid.color;
  }

  // Renders the animation matching the type.
  const renderAnimation = () => {
    switch (type) {
      case "dots":
        return (
          <span className={styles["uni-loading-dots"]} aria-hidden="true">
            <span className={styles["uni-loading-dot"]} />
            <span className={styles["uni-loading-dot"]} />
            <span className={styles["uni-loading-dot"]} />
          </span>
        );
      case "bars":
        return (
          <span className={styles["uni-loading-bars"]} aria-hidden="true">
            <span className={styles["uni-loading-bar"]} />
            <span className={styles["uni-loading-bar"]} />
            <span className={styles["uni-loading-bar"]} />
          </span>
        );
      case "ring":
        return (
          <span className={styles["uni-loading-ring"]} aria-hidden="true">
            <span className={styles["uni-loading-ring-arc"]} />
          </span>
        );
      case "pulse":
        return (
          <span className={styles["uni-loading-pulse"]} aria-hidden="true" />
        );
      case "spinner":
      default:
        return (
          <span className={styles["uni-loading-spinner"]} aria-hidden="true" />
        );
    }
  };

  return (
    <div
      className={rootClasses}
      style={Object.keys(style).length ? style : undefined}
      role="progressbar"
      aria-label={label ?? "Loading"}
    >
      {renderAnimation()}
      {label && <span className={styles["uni-loading-label"]}>{label}</span>}
    </div>
  );
};
