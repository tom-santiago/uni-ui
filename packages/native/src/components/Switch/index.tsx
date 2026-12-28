import React from "react";
import {
  Animated,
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
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor } from "../../theme/themeColors";

/**
 * Grouped Switch appearance — same API/definition as web
 * (defined in the web component file).
 */
export interface SwitchAppearanceProps {
  /** Track and handle scale. Default: "medium". */
  size?: SizesNamesTypes;
  /** Accent color (default: "primary"). */
  background?: AccentColorNamesTypes;
}

/**
 * Switch — following Google's Material 3 (M3) (port of the web component).
 *
 * Geometry mirrors `Switch.module.css`: 52x32px track in the standard
 * size with a 16px (off) / 24px (on) handle and 20px travel; size
 * variants remap track/handle/translate per scale (table below).
 *
 * M3 semantics (mirrors web CSS):
 * - off: track with `outline` border and `surfaceVariant` background,
 *   small handle in `outline` color on the left
 * - on: track filled with the accent color, larger (24px) handle in
 *   `onPrimary` (fixed token from web CSS) on the right
 * - disabled: reduced opacity in any state
 *
 * Differences vs web:
 * - The `shadow` and `className` props were removed (native shadows in
 *   RN come from theme/elevation; `className` has no equivalent).
 * - The animation uses `Animated` with `useNativeDriver` (~180ms) for
 *   the handle travel; the simultaneous handle growth follows the
 *   origin/target state (no size interpolation).
 * - Controlled/uncontrolled modes via `checked?: boolean`.
 *
 * Accessibility:
 * - `Pressable` with `accessibilityRole="switch"` and `checked` state
 *   + `disabled`.
 */
export interface SwitchProps {
  /** Text shown next to the switch. */
  label?: React.ReactNode;
  /** On/off state. When omitted, controlled internally. */
  checked?: boolean;
  /** Disables the Switch. */
  disabled?: boolean;
  /** Called with the new value (boolean) on toggle. */
  onChange?: (checked: boolean) => void;
  /** Track appearance (size and accent color). */
  appearance?: SwitchAppearanceProps;
  /** Text (label) style. */
  text?: TextAppearanceProps;
  /** Track border style. */
  border?: BorderAppearanceProps;
  /** Custom container dimensions. */
  dimension?: DimensionProps;
  /** Space between the switch and the label (px). Default: 12. */
  gap?: number;
  /** Extra style applied to the container. */
  style?: StyleProp<ViewStyle>;
}

// ── Geometry per scale (Switch.module.css) ────────────────
interface SwitchSizeTokens {
  trackWidth: number;
  trackHeight: number;
  handleOff: number;
  handleOn: number;
  translateOn: number;
}

const SIZE_TOKENS: Record<SizesNamesTypes, SwitchSizeTokens> = {
  extra_small: {
    trackWidth: 40,
    trackHeight: 26,
    handleOff: 12,
    handleOn: 18,
    translateOn: 15,
  },
  small: {
    trackWidth: 46,
    trackHeight: 28,
    handleOff: 14,
    handleOn: 21,
    translateOn: 17,
  },
  medium: {
    trackWidth: 52,
    trackHeight: 32,
    handleOff: 16,
    handleOn: 24,
    translateOn: 20,
  },
  large: {
    trackWidth: 58,
    trackHeight: 36,
    handleOff: 18,
    handleOn: 27,
    translateOn: 22,
  },
  extra_large: {
    trackWidth: 64,
    trackHeight: 40,
    handleOff: 20,
    handleOn: 30,
    translateOn: 24,
  },
};

/** Handle transition duration (~0.2s from web CSS). */
const ANIMATION_DURATION = 180;

/** CSS accent variants → theme token (warning→error etc). */
const ACCENT_TOKEN: Record<AccentColorNamesTypes, string> = {
  primary: "primary",
  secondary: "secondary",
  error: "error",
  warning: "error",
  info: "secondary",
  success: "tertiary",
  tertiary: "tertiary",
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
 * Switch — M3 on/off control with label and controlled/uncontrolled
 * modes.
 *
 * @example
 * ```tsx
 * <Switch label="Notifications" checked={on} onChange={setOn} />
 * <Switch appearance={{ size: "large", background: "error" }} label="Safe mode" />
 * ```
 */
export const Switch = React.memo(function Switch({
  label,
  checked,
  disabled = false,
  onChange,
  appearance,
  text,
  border,
  dimension,
  gap = 12,
  style,
}: SwitchProps) {
  const themeContext = useThemeOptional();
  const theme = themeContext?.theme as Record<string, string> | undefined;

  // Uncontrolled mode when `checked` is not provided.
  const [internalChecked, setInternalChecked] = React.useState(false);
  const isControlled = typeof checked === "boolean";
  const isChecked = isControlled ? checked : internalChecked;

  const sizeName: SizesNamesTypes = appearance?.size ?? "medium";
  const tokens = SIZE_TOKENS[sizeName];

  const accentName = appearance?.background ?? "primary";
  const accent = theme
    ? resolveThemeColor(theme, ACCENT_TOKEN[accentName])
    : undefined;
  const accentColor = accent ?? theme?.primary;

  // Track/handle colors mirroring Switch.module.css.
  // Disabled: track surface-container-highest + border outline-variant,
  // handle surface-container-highest, label outline (mirrors web rules).
  const disabledPalette = {
    track: theme?.surfaceContainerHighest ?? LIGHT.surfaceContainerHighest,
    border: theme?.outlineVariant ?? LIGHT.outlineVariant,
    outline: theme?.outline ?? LIGHT.outline,
  };
  const trackOff = disabled ? disabledPalette.track : (theme?.surfaceVariant ?? "transparent");
  const trackBorderWidth = border?.width ?? 2;
  const trackBorderColor = disabled
    ? disabledPalette.border
    : border?.color
      ? (resolveThemeColor(theme ?? {}, border.color === "notFocus" ? "outline" : border.color) ??
        theme?.outline)
      : theme?.outline;
  const handleOnColor = theme?.onPrimary;
  const handleOffColor = disabled ? disabledPalette.track : theme?.outline;

  // Handle position: travel between off (16px) and on (24px).
  const translateAnim = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(translateAnim, {
      toValue: isChecked ? 1 : 0,
      duration: ANIMATION_DURATION,
      useNativeDriver: true,
    }).start();
  }, [isChecked, translateAnim]);

  const translateX = translateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, tokens.translateOn],
  });

  const handleSize = isChecked ? tokens.handleOn : tokens.handleOff;
  // 4px inset from CSS (track padding between the handle and the border).
  const handleLeft = trackBorderWidth + 4;
  const handleTop = (tokens.trackHeight - handleSize) / 2;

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
        minHeight: 48, // M3 touch target (Switch.module.css)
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

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isChecked, disabled }}
      disabled={disabled}
      onPress={handlePress}
      style={containerStyle}
    >
      <View
        style={{
          width: tokens.trackWidth,
          height: tokens.trackHeight,
          borderWidth: trackBorderWidth,
          borderRadius: tokens.trackHeight / 2,
          borderColor: isChecked && !disabled ? accentColor : trackBorderColor,
          backgroundColor: isChecked && !disabled ? accentColor : trackOff,
          justifyContent: "center",
        }}
      >
        <Animated.View
          style={{
            position: "absolute",
            left: handleLeft,
            top: handleTop,
            width: handleSize,
            height: handleSize,
            borderRadius: handleSize / 2,
            backgroundColor: isChecked ? handleOnColor : handleOffColor,
            transform: [{ translateX }],
          }}
        />
      </View>
      {label != null && (
        <RNText
          style={{
            fontSize: text?.size ?? 14,
            // Core uses weight numbers (CSS format); the cast only aligns the types.
            fontWeight: text?.weight as TextStyle["fontWeight"],
            // Web CSS keeps the label in on-surface; disabled uses outline.
            color: disabled ? (theme?.outline ?? LIGHT.outline) : theme?.onSurface,
          }}
        >
          {label}
        </RNText>
      )}
    </Pressable>
  );
});