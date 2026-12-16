"use client";

import React from "react";
import styles from "./Button.module.css";
import type { DimensionProps } from "uni-ui-core";
import { useFormContext } from "../../contexts/FormContext";
import { getTypographyClass, getShapeClass } from "../../utils/sizeClasses";
import { resolveDimensionStyle } from "../../utils/dimension";
import { resolveM3ColorPair } from "../../utils/color";
import type { PaddingSizeNamesTypes } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";

export type ButtonTypesNames = "submit" | "reset" | "button";
export type ButtonVariantNamesTypes =
  | "elevated"
  | "filled"
  | "tonal"
  | "outlined"
  | "text";

export interface ButtonProps {
  variant?: ButtonVariantNamesTypes;
  dimension?: DimensionProps;
  disabled?: boolean;
  label: React.ReactNode;
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  type?: ButtonTypesNames;
}

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

// Total ripple duration (ms); controlled via Web Animations API
const RIPPLE_DURATION_MS = 900;

// Initial ripple scale (0–1): the circle starts smaller at the click point
// and grows to scale(1), covering the whole button.
const RIPPLE_START_SCALE = 0.1;

// Ripple keyframes: starts smaller with 0.3 opacity, grows to cover the
// button and ends transparent (equivalent to the old `uni-ripple` CSS keyframe)
const RIPPLE_KEYFRAMES: Keyframe[] = [
  { transform: `scale(${RIPPLE_START_SCALE})`, opacity: 0.3 },
  { transform: "scale(1)", opacity: 0.25, offset: 0.7 },
  { transform: "scale(1)", opacity: 0 },
];

const RIPPLE_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const Button = React.memo(function Button({
  label,
  disabled = false,
  loading = false,
  onClick,
  className = "",
  dimension,
  variant = "filled",
  color = "primary",
  leftIcon,
  rightIcon,
  type = "button",
  padding = "extra_small",
}: ButtonProps) {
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
    return {
      ...resolveDimensionStyle(dimension ?? {}),
      ...(pair
        ? {
            "--btn-bg": pair.bg,
            "--btn-fg": pair.fg,
            "--btn-hover": pair.fg,
          }
        : {}),
    };
  }, [color, variant, dimension?.height, dimension?.width]);

  const classes = React.useMemo(
    () =>
      [
        styles.container,
        variant === "elevated" && styles.elevated,
        variant === "outlined" && styles.outlined,
        variant === "text" && styles.textBtn,
        `padding-${padding}`,
        getTypographyClass(padding),
        getShapeClass(padding),
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [variant, padding, className],
  );

  const [ripples, setRipples] = React.useState<RippleItem[]>([]);
  const rippleIdRef = React.useRef(0);
  // Active animations by ripple id; removal happens in `onfinish`
  // (no accumulating timers) and the ref cleanup cancels on unmount
  const rippleAnimsRef = React.useRef(new Map<number, Animation>());

  React.useEffect(
    () => () => {
      rippleAnimsRef.current.forEach((animation) => animation.cancel());
      rippleAnimsRef.current.clear();
    },
    [],
  );

  const removeRipple = React.useCallback((id: number) => {
    setRipples((current) => current.filter((item) => item.id !== id));
    rippleAnimsRef.current.delete(id);
  }, []);

  // Creates a ripple at the given point (or at the center, used by keyboard)
  const addRipple = React.useCallback(
    (element: HTMLElement, clientX?: number, clientY?: number) => {
      if (isBusyRef.current || prefersReducedMotion()) return;

      const rect = element.getBoundingClientRect();
      const x = clientX != null ? clientX - rect.left : rect.width / 2;
      const y = clientY != null ? clientY - rect.top : rect.height / 2;

      // Radius to the farthest corner from the click point, so the ripple covers the whole button
      const radius = Math.hypot(
        Math.max(x, rect.width - x),
        Math.max(y, rect.height - y),
      );

      const id = rippleIdRef.current++;
      setRipples((current) => [
        ...current,
        { id, x: x - radius, y: y - radius, size: radius * 2 },
      ]);
    },
    [],
  );

  // Ripple <span> ref: starts the animation (WAAPI) on mount and
  // cancels on unmount
  const rippleRefCallback = React.useCallback(
    (id: number) => (element: HTMLSpanElement | null) => {
      const existing = rippleAnimsRef.current.get(id);
      if (!element) {
        existing?.cancel();
        rippleAnimsRef.current.delete(id);
        return;
      }
      if (existing) return;

      const animation = element.animate(RIPPLE_KEYFRAMES, {
        duration: RIPPLE_DURATION_MS,
        easing: RIPPLE_EASING,
        fill: "forwards",
      });
      animation.onfinish = () => removeRipple(id);
      rippleAnimsRef.current.set(id, animation);
    },
    [removeRipple],
  );

  // The ripple always runs the full cycle (900ms) and removes itself on
  // onfinish; M3's shrink-on-release was removed because it caused a visual
  // flash on fast clicks (animation ending in reverse mode).

  // Gesture cancellation (e.g. touch scroll): removes the ripple immediately
  const handlePointerCancel = React.useCallback(() => {
    rippleAnimsRef.current.forEach((animation) => animation.cancel());
    rippleAnimsRef.current.clear();
    setRipples([]);
  }, []);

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
          leftIcon && <span className={styles.icon}>{leftIcon}</span>
        )}
        <span className={styles.label}>{label}</span>
        {rightIcon && !loading && (
          <span className={styles.icon}>{rightIcon}</span>
        )}
      </span>
    </button>
  );
});
