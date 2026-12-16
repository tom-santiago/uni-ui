"use client";

import React, { useId } from "react";
import styles from "./Switch.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { AccentColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

/**
 * Switch - following Google's Material 3 (M3).
 *
 * Visual states:
 * - off: bordered track, small handle on the left
 * - on: filled track, larger handle on the right
 * - disabled: reduced opacity in any state
 *
 * Accessibility:
 * - Uses a native <input type="checkbox"> (hidden) for keyboard and
 *   screen reader support.
 * - role="switch" via aria-checked on the input.
 *
 * Styling (same structure as Button):
 * - Props: appearance, text, border, shadow, dimension.
 * - Uses theme tokens directly (--md-sys-color-*) and CSS Modules classes.
 */
export interface SwitchAppearanceProps {
  /** Track and handle scale. Default: "medium". */
  size?: SizesNamesTypes;
  /** Accent color (default: "primary"). */
  background?: AccentColorNamesTypes;
}

export interface SwitchProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "color" | "onChange" | "value"
> {
  /** Text shown next to the switch. */
  label?: string;
  /** On/off state. */
  checked?: boolean;
  /** Called with the new value (boolean) when toggled. */
  onChange?: (checked: boolean) => void;
  /** Extra CSS class applied to the wrapper. */
  className?: string;
  /** Track appearance (size and accent color). */
  appearance?: SwitchAppearanceProps;
  /** Text style (label). */
  text?: TextAppearanceProps;
  /** Track border style. */
  border?: BorderAppearanceProps;
  /** Track shadow. */
  shadow?: ShadowProps | string;
  /** Custom track dimensions. */
  dimension?: DimensionProps;
  /** Space between the switch and the label (px). Default: 12. */
  gap?: number;
}

export const Switch: React.FC<SwitchProps> = ({
  label,
  checked = false,
  onChange,
  className = "",
  disabled = false,
  id,
  gap = 12,
  appearance,
  text,
  border,
  shadow,
  dimension,
  ...rest
}) => {
  const autoId = useId();
  const inputId = id ?? `uni-switch-${autoId}`;

  const textResolved: TextAppearanceProps = {
    color: text?.color,
    weight: text?.weight,
    size: text?.size,
  };

  const borderResolved: BorderAppearanceProps = {
    color: border?.color,
    style: border?.style ?? "solid",
    width: border?.width ?? 2,
  };

  const dimensionResolved: DimensionProps = {
    height: dimension?.height,
    width: dimension?.width,
  };

  const classes = [
    styles["uni-switch"],
    appearance?.size && appearance.size !== "medium"
      ? styles[`uni-switch-size-${appearance.size}`]
      : "",
    appearance?.background && appearance.background !== "primary"
      ? styles[`uni-switch-${appearance.background}`]
      : "",
    checked ? styles["uni-switch-checked"] : "",
    disabled ? styles["uni-switch-disabled"] : "",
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
      <span className={styles["uni-switch-track"]} aria-hidden="true">
        <span className={styles["uni-switch-handle"]} />
      </span>
      <input
        id={inputId}
        type="checkbox"
        role="switch"
        className={styles["uni-switch-native"]}
        checked={checked}
        disabled={disabled}
        aria-checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        {...rest}
      />
      {label && (
        <span className={styles["uni-switch-label"]}>{label}</span>
      )}
    </label>
  );
};
