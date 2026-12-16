"use client";

import React, { useEffect, useState } from "react";
import styles from "./ScrollHintIndicator.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { ArrowDownIcon } from "../icons";

/**
 * ScrollHint - scroll indicator (down arrow).
 *
 * Shows an animated (bouncing) arrow indicating there is more content
 * below. As soon as the user scrolls past a threshold
 * (`scrollThreshold`), the indicator fades out with a smooth transition.
 *
 * @example
 * <ScrollHintIndicator />
 *
 * @example
 * <ScrollHintIndicator
 *   appearance={{ size: "medium", background: "surface" }}
 *   text={{ color: "primary" }}
 *   border={{ color: "primary", style: "solid", width: 2 }}
 *   position="bottom-center"
 *   scrollThreshold={120}
 *   duration={400}
 * />
 */

export type ScrollHintPosition =
  "bottom-center" | "bottom-left" | "bottom-right" | "center";

export interface ScrollHintAppearance {
  size?: SizesNamesTypes;
  background?: ColorNamesTypes;
}

export interface ScrollHintProps {
  /** Appearance (nominal size and background color). */
  appearance?: ScrollHintAppearance;
  /** Text appearance (arrow color). */
  text?: TextAppearanceProps;
  /** Circle border appearance. */
  border?: BorderAppearanceProps;
  /** Circle shadow. */
  shadow?: ShadowProps | string;
  /** Circle dimensions (diameter). Accepts a number (px) or a string. */
  dimension?: DimensionProps;
  /**
   * Screen position. Default: "bottom-center".
   * - "bottom-center": centered at the bottom.
   * - "bottom-left": bottom-left corner.
   * - "bottom-right": bottom-right corner.
   * - "center": center of the screen.
   */
  position?: ScrollHintPosition;
  /**
   * How many pixels of scrolling until the indicator disappears.
   * Default: 80.
   */
  scrollThreshold?: number;
  /**
   * Duration of the fade-out transition, in ms. Default: 400.
   */
  duration?: number;
  /**
   * Duration of one cycle of the arrow's "bounce" animation, in ms.
   * Default: 1500.
   */
  bounceDuration?: number;
  /**
   * When `true`, the arrow plays the "bounce" animation (up and down).
   * Default: `true`.
   */
  bounce?: boolean;
  /**
   * Element that emits the scroll. If provided, scrolling is measured
   * on that element (e.g. a container with `overflow: auto`).
   * If omitted, window scrolling (`window`) is used.
   */
  scrollRef?: React.RefObject<HTMLElement | null>;
  /**
   * When `true`, the indicator does not disappear on scroll (stays fixed).
   * Useful for demos. Default: `false`.
   */
  persistent?: boolean;
  /** Additional CSS class applied to the root element. */
  className?: string;
}

export const ScrollHintIndicator: React.FC<ScrollHintProps> = ({
  text,
  border,
  shadow,
  dimension,
  position = "bottom-center",
  scrollThreshold = 80,
  duration = 400,
  bounceDuration = 1500,
  bounce = true,
  scrollRef,
  persistent = false,
  className = "",
}) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (persistent) return;

    const target: HTMLElement | Window = scrollRef?.current ?? window;
    const onScroll = () => {
      const top =
        target === window ? window.scrollY : (target as HTMLElement).scrollTop;
      setHidden(top > scrollThreshold);
    };

    // Initial state (e.g. page already open while scrolled).
    onScroll();

    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, [persistent, scrollRef, scrollThreshold]);

  const textResolved: TextAppearanceProps = {
    color: text?.color,
    weight: text?.weight,
    size: text?.size,
  };

  const borderResolved: BorderAppearanceProps = {
    color: border?.color,
    style: border?.style,
    width: border?.width,
  };

  const dimensionResolved: DimensionProps = {
    height: dimension?.height,
    width: dimension?.width,
  };

  const classes = [
    styles["scroll-hint"],
    styles[`scroll-hint-${position}`],
    bounce && styles["scroll-hint-bounce"],
    hidden && styles["scroll-hint-hidden"],

    className,
  ]
    .filter(Boolean)
    .join(" ");

  const shadowValue = resolveShadow(shadow);

  const styleVars: React.CSSProperties = {
    "--shadow": shadowValue,
    "--scroll-hint-duration": `${duration}ms`,
    "--scroll-hint-bounce-duration": `${bounceDuration}ms`,
    // Circle diameter (dimension defines the size, in px or as string).
    ...(dimensionResolved.width != null
      ? { "--scroll-hint-size": dimensionResolved.width }
      : {}),
    ...(dimensionResolved.height != null
      ? { "--scroll-hint-size": dimensionResolved.height }
      : {}),
    ...(textResolved.size != null
      ? { fontSize: `${textResolved.size}px` }
      : {}),
    ...(textResolved.weight != null ? { fontWeight: textResolved.weight } : {}),
    // Inherited by .scroll-hint-circle.
    ...(borderResolved.width != null
      ? { "--hint-border-width": `${borderResolved.width}px` }
      : {}),
    ...(borderResolved.style != null
      ? { "--hint-border-style": borderResolved.style }
      : {}),
  } as React.CSSProperties;

  return (
    <div
      className={classes}
      style={styleVars}
      role="presentation"
      aria-hidden={hidden || undefined}
    >
      <span className={styles["scroll-hint-circle"]}>
        <ArrowDownIcon className={styles["scroll-hint-arrow"]} />
      </span>
    </div>
  );
};
