"use client";

import React from "react";
import styles from "./ButtonIcon.module.css";
import type { DimensionProps } from "uni-ui-core";
import { useFormContext } from "../../contexts/FormContext";
import { getShapeClass } from "../../utils/sizeClasses";
import { resolveDimensionStyle } from "../../utils/dimension";
import { resolveM3ColorPair } from "../../utils/color";
import { useRipple } from "../../utils/useRipple";
import type { PaddingSizeNamesTypes } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { ButtonTypesNames, ButtonVariantNamesTypes } from "../Button";

export type { ButtonTypesNames, ButtonVariantNamesTypes };

// Square container side (px) per padding scale — M3 icon-button
// proportions: a 24px icon inside the square (40px at extra_small,
// the M3 standard touch target). Overrides the CSS default when the
// consumer does not pass an explicit `dimension`.
const ICON_BUTTON_SIZES: Record<PaddingSizeNamesTypes, number> = {
  extra_small: 40,
  small: 48,
  medium: 56,
  large: 64,
  extra_large: 72,
};

export interface ButtonIconProps {
  variant?: ButtonVariantNamesTypes;
  dimension?: DimensionProps;
  disabled?: boolean;
  /** Icon content (M3 standard: a 24px SVG, e.g. `<PlusIcon />`). */
  icon: React.ReactNode;
  /**
   * Accessible name for the icon ("Search", "Delete", ...). Rendered as
   * `aria-label`; since the component has no visible label, providing it
   * is strongly recommended (M3 icon-buttons spec).
   */
  label?: string;
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  loading?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  type?: ButtonTypesNames;
}

export const ButtonIcon = React.memo(function ButtonIcon({
  icon,
  label,
  disabled = false,
  loading = false,
  onClick,
  className = "",
  dimension,
  variant = "filled",
  color = "primary",
  type = "button",
  padding = "extra_small",
}: ButtonIconProps) {
  const formContext = useFormContext();
  // Inside a Form only the submit button binds to the aggregated validity;
  // cancel/clear/delete buttons are unrelated to form validation.
  // Outside a Form (no context), the button is never blocked by validity.
  const isDisabled =
    disabled ||
    (type === "submit" && Boolean(formContext) && !formContext?.isValid);
  // Loading keeps the variant colors but blocks interaction
  const isBusy = isDisabled || loading;

  // Ref mirroring isBusy for stable handlers (React.memo + useCallback)
  const isBusyRef = React.useRef(isBusy);
  React.useEffect(() => {
    isBusyRef.current = isBusy;
  }, [isBusy]);

  // Variant color (Button convention): any ColorNamesTypes token becomes
  // the CSS variables --btn-bg/--btn-fg, consumed by the container/state layers.
  // Filled/tonal consume the contrast pair; outlined/text use the CSS default.
  const styleVars = React.useMemo<React.CSSProperties>(() => {
    const isColorVariant = variant === "filled" || variant === "tonal";
    const pair = isColorVariant ? resolveM3ColorPair(color, variant === "tonal") : null;
    // Numeric width stays fluid (min(Npx, 100%)), same convention as
    // `resolveDimensionStyle`.
    const width =
      dimension?.width == null
        ? ICON_BUTTON_SIZES[padding]
        : typeof dimension.width === "number"
          ? `min(${dimension.width}px, 100%)`
          : dimension.width;
    const height = dimension?.height ?? ICON_BUTTON_SIZES[padding];
    return {
      ...resolveDimensionStyle(dimension ?? {}),
      // Square container from the padding scale; an explicit
      // `dimension` (width/height) takes precedence.
      width,
      height,
      ...(pair
        ? {
            "--btn-bg": pair.bg,
            "--btn-fg": pair.fg,
            "--btn-hover": pair.fg,
          }
        : {}),
    };
  }, [color, variant, dimension?.height, dimension?.width, padding]);

  const classes = React.useMemo(
    () =>
      [
        styles.container,
        variant === "elevated" && styles.elevated,
        variant === "outlined" && styles.outlined,
        variant === "text" && styles.textBtn,
        getShapeClass(padding),
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [variant, padding, className],
  );

  // Shared M3 ripple (utils/useRipple): ripples run the full cycle (900ms)
  // and remove themselves on onfinish.
  const { ripples, addRipple, rippleRefCallback, cancelRipples } = useRipple(
    isBusyRef,
  );

  const handlePointerCancel = React.useCallback(() => {
    cancelRipples();
  }, [cancelRipples]);

  const handlePointerDown = React.useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (isBusyRef.current) return;
      addRipple(event.currentTarget, event.clientX, event.clientY);
    },
    [addRipple],
  );

  // M3: keyboard (Enter/space) also produces a ripple, at the button center
  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (isBusyRef.current) return;
      if (event.key === "Enter" || event.key === " ") {
        addRipple(event.currentTarget);
      }
    },
    [addRipple],
  );

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (isBusyRef.current) return;
      onClick?.(event);
    },
    [onClick],
  );

  return (
    <button
      className={classes}
      style={styleVars}
      aria-label={label}
      aria-disabled={isBusy || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      type={type}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          ref={rippleRefCallback(ripple.id)}
          aria-hidden="true"
          className={styles.ripple}
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
        />
      ))}
      <span className={styles.content}>
        {loading ? (
          <span className={styles.spinner} aria-hidden="true" />
        ) : (
          <span className={styles.icon}>{icon}</span>
        )}
      </span>
    </button>
  );
});