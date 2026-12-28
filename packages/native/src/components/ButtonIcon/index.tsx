import React from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  View as RNView,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  getNativeShadowStyle,
  SHAPE_RADII,
  type ColorNamesTypes,
  type DimensionProps,
  type PaddingSizeNamesTypes,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";
import type { ButtonVariantNamesTypes } from "../Button";

// Square container side (px) per padding scale — M3 icon-button
// proportions: a 24px icon inside the square (40px at extra_small,
// the M3 standard touch target). Same scale as web (`ICON_BUTTON_SIZES`).
const ICON_BUTTON_SIZES: Record<PaddingSizeNamesTypes, number> = {
  extra_small: 40,
  small: 48,
  medium: 56,
  large: 64,
  extra_large: 72,
};

/** `DimensionProps` → RN style (only numeric/px values apply). */
function resolveDimension(dimension?: DimensionProps): ViewStyle {
  const px = (value: number | string | undefined): number | undefined =>
    typeof value === "number" ? value : undefined;
  if (!dimension) return {};
  const { width, height, minWidth, maxWidth, minHeight, maxHeight } = dimension;
  const w = px(width);
  const h = px(height);
  const minW = px(minWidth);
  const maxW = px(maxWidth);
  const minH = px(minHeight);
  const maxH = px(maxHeight);
  return {
    ...(w !== undefined && { width: w }),
    ...(h !== undefined && { height: h }),
    ...(minW !== undefined && { minWidth: minW }),
    ...(maxW !== undefined && { maxWidth: maxW }),
    ...(minH !== undefined && { minHeight: minH }),
    ...(maxH !== undefined && { maxHeight: maxH }),
  };
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// M3 fallbacks ("light" scheme) for use outside a ThemeProvider.
const FALLBACK = {
  primary: LIGHT.primary,
  onPrimary: LIGHT.onPrimary,
  outline: LIGHT.outline,
  outlineVariant: LIGHT.outlineVariant,
  surfaceContainerHigh: LIGHT.surfaceContainerHigh,
  surfaceContainerHighest: LIGHT.surfaceContainerHighest,
  shadow: LIGHT.shadow,
};

/** Contrast pair color per variant (undefined when transparent). */
function buttonPair(
  variant: ButtonVariantNamesTypes,
  color: ColorNamesTypes,
  theme: object | undefined,
): { bg?: string; fg?: string; transparent?: boolean } {
  const scheme = theme ?? {};
  if (variant === "filled" || variant === "tonal") {
    const pair = resolveThemeColorPair(scheme, color, variant === "tonal");
    return {
      bg: pair?.bg ?? resolveThemeColor(scheme, color) ?? FALLBACK.primary,
      fg: pair?.fg ?? FALLBACK.onPrimary,
    };
  }
  if (variant === "elevated") {
    return {
      bg: resolveThemeColor(scheme, "surface-container-high") ?? FALLBACK.surfaceContainerHigh,
      fg: resolveThemeColor(scheme, color) ?? FALLBACK.primary,
    };
  }
  // outlined / text: transparent background, accent in the token color.
  return {
    transparent: true,
    fg: resolveThemeColor(scheme, color) ?? FALLBACK.primary,
  };
}

export interface ButtonIconProps {
  /** M3 visual variant. Default: `"filled"`. */
  variant?: ButtonVariantNamesTypes;
  /** Theme accent color token. Default: `"primary"`. */
  color?: ColorNamesTypes;
  /** Disables the button (M3 opacity + no interaction). */
  disabled?: boolean;
  /** Shows the loading indicator and blocks the tap. */
  loading?: boolean;
  /** Icon content (M3 standard: a 24px icon). */
  icon: React.ReactNode;
  /**
   * Accessible name for the icon ("Search", "Delete", ...) — since the
   * component has no visible label, providing it is strongly recommended
   * (M3 icon-buttons spec).
   */
  label?: string;
  /** Padding/radius scale (also drives the square container side). Default: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
  /** Button dimensions (numbers = px only in RN). */
  dimension?: DimensionProps;
  /** Called on press (never fires with `disabled`/`loading`). */
  onClick?: () => void;
  /** Extra container style. */
  style?: StyleProp<ViewStyle>;
  // Note: same as web's Button — RN has no auto-submit button, so there is
  // no `type` prop here. Validity gating is done by the consumer with
  // `useFormContext().isValid`.
}

/**
 * ButtonIcon — Material 3 icon-only button for React Native, mirroring web
 * ButtonIcon (and the Button component's configurations: same variants/colors).
 *
 * Press feedback via opacity (web's ripple does not exist in RN);
 * `loading` swaps the `icon` for the indicator and blocks the tap.
 *
 * @example
 * ```tsx
 * <ButtonIcon icon={<PlusIcon />} label="Add" variant="filled" onClick={add} />
 * <ButtonIcon icon={<TrashIcon />} label="Delete" variant="text" color="error" disabled />
 * ```
 */
export const ButtonIcon = React.memo(function ButtonIcon({
  variant = "filled",
  color = "primary",
  disabled = false,
  loading = false,
  icon,
  label,
  padding = "extra_small",
  dimension,
  onClick,
  style,
}: ButtonIconProps) {
  const theme = useThemeOptional()?.theme as object | undefined;
  const isBusy = disabled || loading;
  const [pressed, setPressed] = React.useState(false);

  // Press feedback: opacity 0.7 while pressed.
  const pressValue = React.useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    Animated.timing(pressValue, {
      toValue: pressed ? 0.7 : 1,
      duration: 100,
      useNativeDriver: true,
    }).start();
  }, [pressed, pressValue]);

  const pair = React.useMemo(
    () => buttonPair(variant, color, theme),
    [variant, color, theme],
  );

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(() => {
    // Square container from the padding scale; explicit numeric
    // `dimension` overrides win (applied after, via resolveDimension).
    const side = ICON_BUTTON_SIZES[padding];
    const disabledBg =
      resolveThemeColor(theme ?? {}, "surface-container-highest") ??
      FALLBACK.surfaceContainerHighest;
    return {
      alignItems: "center",
      justifyContent: "center",
      width: side,
      height: side,
      borderRadius: SHAPE_RADII[padding],
      backgroundColor: disabled ? disabledBg : (pair.transparent ? "transparent" : pair.bg),
      ...(variant === "outlined"
        ? {
            borderWidth: 2,
            borderColor: disabled
              ? (resolveThemeColor(theme ?? {}, "outline-variant") ?? FALLBACK.outlineVariant)
              : (resolveThemeColor(theme ?? {}, "outline") ?? FALLBACK.outline),
          }
        : {}),
      ...(variant === "elevated" && !disabled
        ? getNativeShadowStyle(
            1,
            resolveThemeColor(theme ?? {}, "shadow") ?? FALLBACK.shadow,
          )
        : {}),
      ...resolveDimension(dimension),
    };
  }, [variant, pair, theme, padding, dimension, disabled]);

  const iconColor = disabled
    ? (resolveThemeColor(theme ?? {}, "outline") ?? FALLBACK.outline)
    : (pair.fg ?? FALLBACK.onPrimary);

  return (
    <AnimatedPressable
      style={[
        containerStyle,
        { opacity: pressValue as unknown as ViewStyle["opacity"] },
        style,
      ]}
      disabled={isBusy}
      onPress={onClick}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : (
        <RNView>{icon}</RNView>
      )}
    </AnimatedPressable>
  );
});