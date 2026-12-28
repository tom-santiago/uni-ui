import React from "react";
import {
  Pressable,
  Text as RNText,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import type {
  AccentColorNamesTypes,
  BorderAppearanceProps,
  DimensionProps,
  SizesNamesTypes,
  TextAppearanceProps,
  TextColorNamesTypes,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor } from "../../theme/themeColors";

/**
 * Grouped Radio appearance — same API as web
 * (defined in the web component file).
 */
export interface RadioAppearanceProps {
  /** Circle scale. Default: "medium" (18px). */
  size?: SizesNamesTypes;
  /** Accent color (shortcut for `color`). */
  background?: AccentColorNamesTypes;
}

/**
 * Radio — following Google's Material 3 (M3) (port of the web component).
 *
 * Geometry mirrors `Radio.module.css`: 18x18px circle (token per
 * `appearance.size`: extra_small 14/9, small 16/10, medium 18/12,
 * large 21/14, extra_large 24/16 — circle/dot), 2px border and central
 * dot when selected.
 *
 * Visual states:
 * - unselected: empty circle with border
 * - selected: circle with central dot in the accent color
 * - disabled: reduced opacity in any state
 *
 * Differences vs web:
 * - The `shadow` prop was removed: native shadows in RN come from the
 *   component's theme/elevation, not a shadow prop.
 * - The rest of web `<input>` attributes (`className`, `id`, `...rest`)
 *   were removed — no React Native equivalent.
 * - `checked` accepts `undefined` (uncontrolled); with a value it is
 *   controlled.
 *
 * Accessibility:
 * - `Pressable` with `accessibilityRole="radio"` and `checked` state
 *   + `disabled`.
 */
export interface RadioProps {
  /** Text shown next to the circle. */
  label?: React.ReactNode;
  /** Accent color (shortcut for `appearance.background`). Default: "primary". */
  color?: AccentColorNamesTypes;
  /** Radio value (used in groups). */
  value?: string;
  /** Checked state. When omitted, the state is controlled internally. */
  checked?: boolean;
  /** Disables the Radio. */
  disabled?: boolean;
  /** Called with the new value (boolean) on selection. */
  onChange?: (checked: boolean) => void;
  /** Space between the circle and the label (px). Default: 12. */
  gap?: number;
  /** Grouped appearance config (size and accent color). */
  appearance?: RadioAppearanceProps;
  /** Text appearance (color, weight and size). */
  text?: TextAppearanceProps;
  /** Border appearance (color, style and width). */
  border?: BorderAppearanceProps;
  /** Custom container dimensions. */
  dimension?: DimensionProps;
  /** Extra style applied to the container. */
  style?: StyleProp<ViewStyle>;
}

/** Circle/dot (px) per size scale — Radio.module.css. */
const SIZE_TOKENS: Record<
  SizesNamesTypes,
  { circle: number; dot: number }
> = {
  extra_small: { circle: 14, dot: 9 },
  small: { circle: 16, dot: 10 },
  medium: { circle: 18, dot: 12 },
  large: { circle: 21, dot: 14 },
  extra_large: { circle: 24, dot: 16 },
};

/** Default circle border width (Radio.module.css). */
const DEFAULT_BORDER_WIDTH = 2;

/**
 * CSS accent variants → theme token (same remapping as
 * `Radio.module.css`: warning→error, info→secondary, success→tertiary).
 */
const ACCENT_TOKEN: Record<AccentColorNamesTypes, string> = {
  primary: "primary",
  secondary: "secondary",
  error: "error",
  warning: "error",
  info: "secondary",
  success: "tertiary",
  tertiary: "tertiary",
};

/** `text.color` (web) → theme token by name. */
const TEXT_COLOR_TOKEN: Record<TextColorNamesTypes, string> = {
  primary: "onSurface",
  secondary: "onSurfaceVariant",
  tertiary: "onSurfaceVariant",
  disabled: "onSurface",
};

/** Converts core dimensions to RN styles (number = dp; "%" preserved). */
function toRNDimension(
  value: number | string | undefined,
): number | string | undefined {
  if (value == null) return undefined;
  if (typeof value === "number") return value;
  return value.endsWith("%") ? value : undefined;
}

/**
 * Radio — M3 radio button with label and controlled/uncontrolled modes.
 *
 * @example
 * ```tsx
 * <Radio label="Monthly plan" checked={plan === "monthly"} onChange={() => set("monthly")} />
 * <Radio label="Large" appearance={{ size: "large" }} color="error" />
 * ```
 */
export const Radio = React.memo(function Radio({
  label,
  color = "primary",
  value,
  checked,
  disabled = false,
  onChange,
  gap = 12,
  appearance,
  text,
  border,
  dimension,
  style,
}: RadioProps) {
  const themeContext = useThemeOptional();
  const theme = themeContext?.theme as Record<string, string> | undefined;

  // Uncontrolled mode when `checked` is not provided.
  const [internalChecked, setInternalChecked] = React.useState(false);
  const isControlled = typeof checked === "boolean";
  const isChecked = isControlled ? checked : internalChecked;

  const sizeName: SizesNamesTypes = appearance?.size ?? "medium";
  const { circle: circleSize, dot: dotSize } = SIZE_TOKENS[sizeName];

  // `appearance.background` takes priority over the `color` shortcut (web).
  const accentName = appearance?.background ?? color;
  const accent = theme
    ? resolveThemeColor(theme, ACCENT_TOKEN[accentName])
    : undefined;
  const accentColor = accent ?? theme?.primary;

  // Border: `border` prop when given, otherwise the CSS 2px outline.
  // Disabled: circle surface-container-highest, border outline-variant,
  // dot surface-container-highest, label outline (mirrors web rules).
  const disabledPalette = {
    box: theme?.surfaceContainerHighest ?? LIGHT.surfaceContainerHighest,
    border: theme?.outlineVariant ?? LIGHT.outlineVariant,
    outline: theme?.outline ?? LIGHT.outline,
  };
  const borderWidth = border?.width ?? DEFAULT_BORDER_WIDTH;
  const borderColor = disabled
    ? disabledPalette.border
    : (border?.color
      ? theme
        ? resolveThemeColor(theme, border.color === "notFocus" ? "outline" : border.color)
        : undefined
      : undefined) ??
      (theme?.outline ?? accentColor);

  // Text (Radio.module.css: 14px, onSurface).
  const textColor = disabled
    ? (theme?.outline ?? LIGHT.outline)
    : text?.color
      ? (theme
          ? resolveThemeColor(theme, TEXT_COLOR_TOKEN[text.color])
          : undefined) ?? theme?.onSurface
      : theme?.onSurface;

  const handlePress = React.useCallback(() => {
    if (isChecked) return; // radio: selection is one-way (like the native input)
    if (!isControlled) setInternalChecked(true);
    onChange?.(true);
  }, [isChecked, isControlled, onChange]);

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(
    () => [
      {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 4,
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

  const dotStyle = React.useMemo<StyleProp<ViewStyle>>(
    () => ({
      width: dotSize,
      height: dotSize,
      borderRadius: dotSize / 2,
      backgroundColor: disabled
        ? disabledPalette.box
        : isChecked
          ? accentColor
          : "transparent",
    }),
    [dotSize, accentColor, isChecked, disabled, disabledPalette.box],
  );

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isChecked, disabled }}
      disabled={disabled}
      onPress={handlePress}
      // `value` has no native equivalent; kept in the API contract.
      testID={value}
      style={containerStyle}
    >
      <View
        style={{
          width: circleSize,
          height: circleSize,
          borderWidth,
          // The prop's `border.style` only has a visual effect on web; RN
          // only supports solid borders — ignored here.
          borderRadius: circleSize / 2,
          borderColor,
          backgroundColor: disabled ? disabledPalette.box : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View style={dotStyle} />
      </View>
      {label != null && (
        <RNText
          style={{
            fontSize: text?.size ?? 14,
            // Core uses weight numbers (CSS format); the cast only aligns the types.
            fontWeight: text?.weight as TextStyle["fontWeight"],
            color: textColor,
          }}
        >
          {label}
        </RNText>
      )}
    </Pressable>
  );
});