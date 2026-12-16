"use client";

import React, { useId } from "react";
import styles from "./Radio.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { AccentColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

/**
 * Radio - following Google's Material 3 (M3).
 *
 * Same props and CSS structure as the Button component:
 * uses theme tokens (--md-sys-color-*) and CSS Modules classes,
 * so changing props changes colors and styles automatically.
 *
 * Visual states:
 * - unselected: empty circle with a border
 * - selected: filled circle with a center dot
 * - disabled: reduced opacity in any state
 *
 * Accessibility:
 * - Uses a native <input type="radio"> (hidden) for keyboard and
 *   screen reader support.
 * - Grouping via `name` (native input prop) for single selection.
 */
export interface RadioAppearanceProps {
  size?: SizesNamesTypes;
  background?: AccentColorNamesTypes;
}

export interface RadioProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "size" | "color" | "onChange" | "value" | "checked"
  > {
  /** Text shown next to the circle. */
  label?: string;
  /** Accent color (shortcut for `appearance.background`). Default: "primary". */
  color?: AccentColorNamesTypes;
  /** Radio value (used in groups with `name`). */
  value?: string;
  checked?: boolean;
  disabled?: boolean;
  /** Called with the new value (boolean) when selected. */
  onChange?: (checked: boolean) => void;
  /** Additional CSS class applied to the container. */
  className?: string;
  /** Space between the circle and the label (px). Default: 12. */
  gap?: number;
  /** Sombra (ShadowProps | string). */
  shadow?: ShadowProps | string;
  /** Grouped appearance config (size and accent color). */
  appearance?: RadioAppearanceProps;
  /** Text appearance (color, weight and size). */
  text?: TextAppearanceProps;
  /** Border appearance (color, style and width). */
  border?: BorderAppearanceProps;
  /** Dimensions (height and width). */
  dimension?: DimensionProps;
}

export const Radio: React.FC<RadioProps> = ({
  label,
  color = "primary",
  value,
  checked = false,
  disabled = false,
  id,
  onChange,
  className = "",
  gap = 12,
  shadow,
  appearance,
  text,
  border,
  dimension,
  ...rest
}) => {
  const autoId = useId();
  const inputId = id ?? `uni-radio-${autoId}`;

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

  // `appearance.background` tem prioridade sobre o atalho `color`.
  const accent = appearance?.background ?? color;

  const classes = [
    styles["uni-radio"],
    appearance?.size ? styles[`uni-radio-size-${appearance.size}`] : "",
    accent !== "primary" ? styles[`uni-radio-${accent}`] : "",
    checked ? styles["uni-radio-selected"] : "",
    disabled ? styles["uni-radio-disabled"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const shadowValue = resolveShadow(shadow);

  const styleVars: React.CSSProperties = {
    "--shadow": shadowValue,
    ...(gap ? { gap: `${gap}px` } : {}),
    ...(textResolved.size != null
      ? { fontSize: `${textResolved.size}px` }
      : {}),
    ...(textResolved.weight != null ? { fontWeight: textResolved.weight } : {}),
    ...(borderResolved.width != null
      ? { borderWidth: `${borderResolved.width}px` }
      : {}),
    ...(borderResolved.style != null
      ? { borderStyle: borderResolved.style }
      : {}),
    ...resolveDimensionStyle(dimensionResolved),
  } as React.CSSProperties;

  return (
    <label className={classes} htmlFor={inputId} style={styleVars}>
      <span className={styles["uni-radio-circle"]} aria-hidden="true">
        <span className={styles["uni-radio-dot"]} />
      </span>
      <input
        id={inputId}
        type="radio"
        value={value}
        className={styles["uni-radio-native"]}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        {...rest}
      />
      {label && <span className={styles["uni-radio-label"]}>{label}</span>}
    </label>
  );
};
