"use client";

import React, { useId, useEffect, useMemo } from "react";
import styles from "./CheckBox.module.css";
import type { ColorNamesTypes } from "uni-ui-core";
import { resolveM3ColorPair } from "../../utils/color";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

/**
 * CheckBox — following Google's Material 3 (M3).
 *
 * The `color` prop becomes the `--cb-accent` CSS variables (box
 * background/border) and `--cb-mark` (check/tick, on-* contrast pair),
 * consumed by the CSS Module with theme-token fallbacks.
 *
 * Visual states:
 * - unchecked: empty box with border
 * - checked: filled box with checkmark
 * - indeterminate: filled box with a horizontal tick
 * - disabled: reduced opacity in any state
 *
 * Accessibility:
 * - Uses a native (hidden) <input type="checkbox"> for keyboard and
 *   screen reader support.
 * - Supports the indeterminate state via `indeterminate` (native input
 *   property).
 */
export interface CheckBoxProps {
  /** Custom container dimensions. */
  dimension?: DimensionProps;
  /** Disables the CheckBox. */
  disabled?: boolean;
  /** Label displayed next to the box. */
  label?: React.ReactNode;
  /** Accent color of the box (default `"primary"`). */
  color?: ColorNamesTypes;
  /** Indeterminate state (tick instead of check). */
  indeterminate?: boolean;
  /** Checked state (controlled). */
  checked?: boolean;
  /** Input id (generated automatically when omitted). */
  id?: string;
  /** Called when the state changes. */
  onChange?: (checked: boolean) => void;
  /** Additional CSS class applied to the container. */
  className?: string;
  /** Space between the box and the label (px). Default: 12 (same as Radio/Switch). */
  gap?: number;
}

export const CheckBox: React.FC<CheckBoxProps> = React.memo(function CheckBox({
  label,
  color = "primary",
  indeterminate = false,
  checked = false,
  disabled = false,
  id,
  onChange,
  className = "",
  gap = 12,
  dimension,
}) {
  const autoId = useId().replace(/:/g, "");
  const inputId = id ?? `uni-checkbox-${autoId}`;

  // Contrast pair (same utility as Button/Accordion/Card): the accent is
  // the provided token; the mark uses the corresponding on-*
  // (resolving default fallbacks when the token has no on-* pair).
  const styleVars = useMemo<React.CSSProperties>(
    () =>
      ({
        ...resolveDimensionStyle(dimension ?? {}),
        // !== undefined preserves gap={0} (zero gap is valid).
        ...(gap !== undefined ? { gap: `${gap}px` } : {}),
        ...(() => {
          const pair = resolveM3ColorPair(color);
          return pair
            ? { "--cb-accent": pair.bg, "--cb-mark": pair.fg }
            : {};
        })(),
      }) as React.CSSProperties,
    [color, gap, dimension?.height, dimension?.width],
  );

  const classes = useMemo(
    () =>
      [
        styles.container,
        checked && styles.checked,
        indeterminate && styles.indeterminate,
        disabled && styles.disabled,
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [checked, indeterminate, disabled, className],
  );

  // Keeps the native `indeterminate` property in sync with the prop.
  const inputRef = React.useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label className={classes} htmlFor={inputId} style={styleVars}>
      <span className={styles.box} aria-hidden="true">
        <span className={styles.mark} />
      </span>
      <input
        ref={inputRef}
        id={inputId}
        type="checkbox"
        className={styles.native}
        checked={checked}
        disabled={disabled}
        aria-checked={indeterminate ? "mixed" : checked}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      {label && <span className={styles.label}>{label}</span>}
    </label>
  );
});
