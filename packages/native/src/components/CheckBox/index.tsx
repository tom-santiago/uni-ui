import React from "react";
import {
  Pressable,
  Text as RNText,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import type { ColorNamesTypes, DimensionProps } from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import {
  resolveThemeColor,
  resolveThemeColorPair,
} from "../../theme/themeColors";

/**
 * CheckBox — following Google's Material 3 (M3) (port of the web component).
 *
 * Geometry mirrors `CheckBox.module.css`: 18x18px box with a 2px border
 * and 2px radius, check (10x6px "L" bar rotated -45deg) and indeterminate
 * dash (10x2px). The row takes at least 40px of height (M3 touch target),
 * as in MDK/MDW.
 *
 * Visual states:
 * - unchecked: empty box with border
 * - checked: filled box with checkmark (on-* contrast pair)
 * - indeterminate: filled box with horizontal dash
 * - disabled: reduced opacity in any state
 *
 * Differences vs web:
 * - The `id` and `className` props were removed (DOM/CSS concepts with
 *   no React Native equivalent).
 * - `checked` accepts `undefined`: without a value the component controls
 *   the state internally (uncontrolled); with a value it is controlled.
 * - The check/dash are drawn with plain Views (border trick + rotation),
 *   no SVG. CSS scale/fade transitions are omitted.
 *
 * Accessibility:
 * - `Pressable` with `accessibilityRole="checkbox"` and `checked` state
 *   ("mixed" when indeterminate) + `disabled`.
 */
export interface CheckBoxProps {
  /** Custom container dimensions. */
  dimension?: DimensionProps;
  /** Disables the CheckBox. */
  disabled?: boolean;
  /** Label shown next to the box. */
  label?: React.ReactNode;
  /** Box accent color (default `"primary"`). */
  color?: ColorNamesTypes;
  /** Indeterminate state (dash instead of check). */
  indeterminate?: boolean;
  /** Checked state. When omitted, the state is controlled internally. */
  checked?: boolean;
  /** Called when the state changes. */
  onChange?: (checked: boolean) => void;
  /** Space between the box and the label (px). Default: 12. */
  gap?: number;
  /** Extra style applied to the container. */
  style?: StyleProp<ViewStyle>;
}

// ── Geometry (CheckBox.module.css) ─────────────────────────
const BOX_SIZE = 18;
const BORDER_WIDTH = 2;
const BORDER_RADIUS = 2;
const TOUCH_MIN_HEIGHT = 40;
const H_PADDING = 4;
const MARK_WIDTH = 10;
const MARK_HEIGHT = 6;

/** Converts core dimensions to RN styles (number = dp; "%" preserved). */
function toRNDimension(
  value: number | string | undefined,
): number | string | undefined {
  if (value == null) return undefined;
  if (typeof value === "number") return value;
  return value.endsWith("%") ? value : undefined;
}

/**
 * CheckBox — M3 checkbox with label, indeterminate support and
 * controlled/uncontrolled modes.
 *
 * @example
 * ```tsx
 * <CheckBox label="Accept the terms" onChange={(c) => set(c)} />
 * <CheckBox checked={ok} onChange={setOk} color="error" />
 * <CheckBox indeterminate checked label="Partial selection" />
 * ```
 */
export const CheckBox = React.memo(function CheckBox({
  dimension,
  disabled = false,
  label,
  color = "primary",
  indeterminate = false,
  checked,
  onChange,
  gap = 12,
  style,
}: CheckBoxProps) {
  const themeContext = useThemeOptional();
  const theme = themeContext?.theme as
    | Record<string, string>
    | undefined;

  // Uncontrolled mode when `checked` is not provided.
  const [internalChecked, setInternalChecked] = React.useState(false);
  const isControlled = typeof checked === "boolean";
  const isChecked = isControlled ? checked : internalChecked;

  // Accent and contrast pair (accent → on-*), like on web.
  const accent = theme ? resolveThemeColor(theme, color) : undefined;
  const pair = theme ? resolveThemeColorPair(theme, color) : undefined;
  const accentColor = pair?.bg ?? accent ?? theme?.primary;
  const markColor = pair?.fg ?? theme?.onPrimary;
  // Unchecked: empty box with border in the accent color (same idea as CSS).
  // Disabled: box surface-container-highest, border outline-variant,
  // label outline (mirrors the web disabled rules).
  const disabledPalette = {
    box: theme?.surfaceContainerHighest ?? LIGHT.surfaceContainerHighest,
    border: theme?.outlineVariant ?? LIGHT.outlineVariant,
    outline: theme?.outline ?? LIGHT.outline,
  };
  const borderColor = disabled ? disabledPalette.border : accentColor;
  const labelColor = disabled
    ? disabledPalette.outline
    : theme?.onSurface;

  const handlePress = React.useCallback(() => {
    const next = !isChecked;
    if (!isControlled) setInternalChecked(next);
    onChange?.(next);
  }, [isChecked, isControlled, onChange]);

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(
    () => [
      {
        flexDirection: "row",
        alignItems: "center",
        minHeight: TOUCH_MIN_HEIGHT,
        paddingHorizontal: H_PADDING,
        // gap={0} is valid — we only ignore `undefined`.
        gap,
      },
      dimension
        ? {
            width: toRNDimension(dimension.width),
            height: toRNDimension(dimension.height),
            minWidth: toRNDimension(dimension.minWidth),
            minHeight: toRNDimension(dimension.minHeight),
            maxWidth: toRNDimension(dimension.maxWidth),
            maxHeight: toRNDimension(dimension.maxHeight),
          }
        : undefined,
      style,
    ],
    [gap, disabled, dimension, style],
  );

  const filled = isChecked || indeterminate;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{
        checked: isChecked ? true : indeterminate ? "mixed" : false,
        disabled,
      }}
      disabled={disabled}
      onPress={handlePress}
      style={containerStyle}
    >
      <View
        style={{
          width: BOX_SIZE,
          height: BOX_SIZE,
          borderWidth: BORDER_WIDTH,
          borderRadius: BORDER_RADIUS,
          borderColor: filled ? accentColor : borderColor,
          backgroundColor: disabled
            ? disabledPalette.box
            : filled
              ? accentColor
              : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {isChecked && !indeterminate && (
          <View
            style={{
              width: MARK_WIDTH,
              height: MARK_HEIGHT,
              borderLeftWidth: BORDER_WIDTH,
              borderBottomWidth: BORDER_WIDTH,
              borderColor: markColor,
              // Compensates the optical offset of the rotated "L"
              // (same tweak as the web CSS).
              transform: [{ translateY: -1.5 }, { rotate: "-45deg" }],
            }}
          />
        )}
        {indeterminate && (
          <View
            style={{
              width: MARK_WIDTH,
              height: BORDER_WIDTH,
              backgroundColor: markColor,
            }}
          />
        )}
      </View>
      {label != null && (
        <RNText
          style={{
            fontSize: 14,
            lineHeight: 20,
            color: labelColor,
          }}
        >
          {label}
        </RNText>
      )}
    </Pressable>
  );
});