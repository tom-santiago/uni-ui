import React from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  Text as RNText,
  View as RNView,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import {
  getNativeShadowStyle,
  getPadding,
  SHAPE_RADII,
  TYPE_SCALE,
  type ColorNamesTypes,
  type DimensionProps,
  type PaddingSizeNamesTypes,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";

export type ButtonVariantNamesTypes =
  | "elevated"
  | "filled"
  | "tonal"
  | "outlined"
  | "text";

// Typography role per padding scale — same rule as web's
// `getTypographyClass` (`utils/sizeClasses.ts`).
const TYPOGRAPHY_ROLE: Record<PaddingSizeNamesTypes, keyof typeof TYPE_SCALE> = {
  extra_small: "label-small",
  small: "label-small",
  medium: "label-medium",
  large: "label-large",
  extra_large: "label-large",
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

export interface ButtonProps {
  /** M3 visual variant. Default: `"filled"`. */
  variant?: ButtonVariantNamesTypes;
  /** Theme accent color token. Default: `"primary"`. */
  color?: ColorNamesTypes;
  /** Disables the button (M3 opacity + no interaction). */
  disabled?: boolean;
  /** Shows the loading indicator and blocks interaction. */
  loading?: boolean;
  /** Button text content. */
  label: React.ReactNode;
  /** Padding/radius/typography scale. Default: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
  /** Button dimensions (numbers = px only in RN). */
  dimension?: DimensionProps;
  /** Icon/content on the left of the label. */
  leftIcon?: React.ReactNode;
  /** Icon/content on the right of the label. */
  rightIcon?: React.ReactNode;
  /** Called on press (never fires with `disabled`/`loading`). */
  onClick?: () => void;
  /** Extra container style. */
  style?: StyleProp<ViewStyle>;
  // Note: web Button's `type` prop ("submit"/"reset"/"button") was removed —
  // RN has no auto-submit button. Validity gating is done by the consumer
  // with `useFormContext().isValid`.
}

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

// Disabled state palette (mirrors web Button.module.css disabled rules).
const DISABLED = {
  bg: LIGHT.surfaceContainerHighest, // surface-container-highest
  fg: LIGHT.outline, // outline
  border: LIGHT.outlineVariant, // outline-variant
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
      bg: pair?.bg ?? resolveThemeColorFallback(color, scheme),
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

/** Pair fallback when the theme does not resolve the tonal/base token. */
function resolveThemeColorFallback(color: ColorNamesTypes, theme: object): string {
  return resolveThemeColor(theme, color) ?? FALLBACK.primary;
}

/**
 * Button — Material 3 button for React Native, mirroring web Button.
 *
 * Press feedback via opacity (web's ripple does not exist in RN);
 * `loading` swaps the `leftIcon` for the indicator and blocks the tap.
 *
 * @example
 * ```tsx
 * <Button label="Save" variant="filled" onClick={save} />
 * <Button label="Delete" variant="text" color="error" disabled />
 * ```
 */
export const Button = React.memo(function Button({
  variant = "filled",
  color = "primary",
  disabled = false,
  loading = false,
  label,
  padding = "extra_small",
  dimension,
  leftIcon,
  rightIcon,
  onClick,
  style,
}: ButtonProps) {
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
    const [py, px] = getPadding(padding);
    const disabledColors = {
      bg: resolveThemeColor(theme ?? {}, "surface-container-highest") ?? FALLBACK.surfaceContainerHighest,
      border: resolveThemeColor(theme ?? {}, "outline-variant") ?? FALLBACK.outlineVariant,
    };
    return {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: SHAPE_RADII[padding],
      paddingVertical: py,
      paddingHorizontal: px,
      ...(disabled
        ? {
            backgroundColor: disabledColors.bg,
            ...(variant === "outlined"
              ? { borderWidth: 2, borderColor: disabledColors.border }
              : {}),
          }
        : {
            backgroundColor: pair.transparent ? "transparent" : pair.bg,
            ...(variant === "outlined"
              ? {
                  borderWidth: 2,
                  borderColor:
                    resolveThemeColor(theme ?? {}, "outline") ?? FALLBACK.outline,
                }
              : {}),
          }),
      ...(variant === "elevated" && !disabled
        ? getNativeShadowStyle(
            1,
            resolveThemeColor(theme ?? {}, "shadow") ?? FALLBACK.shadow,
          )
        : {}),
      ...resolveDimension(dimension),
    };
  }, [variant, pair, theme, padding, dimension, disabled]);

  const disabledFg = React.useMemo(
    () => resolveThemeColor(theme ?? {}, "outline") ?? FALLBACK.outline,
    [theme],
  );

  const textStyle = React.useMemo<StyleProp<TextStyle>>(() => {
    const type = TYPE_SCALE[TYPOGRAPHY_ROLE[padding]];
    return {
      fontSize: type.fontSize,
      lineHeight: type.lineHeight,
      letterSpacing: type.letterSpacing,
      // Core's `fontWeight` is a number (CSS format); RN accepts the same family.
      fontWeight: type.fontWeight as TextStyle["fontWeight"],
      // Disabled text uses the outline color (mirrors web disabled rules).
      color: disabled ? disabledFg : pair.fg,
    };
  }, [padding, pair.fg, disabled, disabledFg]);

  const iconColor = disabled ? disabledFg : (pair.fg ?? FALLBACK.onPrimary);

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
      accessibilityState={{ disabled, busy: loading }}
    >
      {loading ? (
        <RNView style={{ marginRight: 8 }}>
          <ActivityIndicator size="small" color={iconColor} />
        </RNView>
      ) : (
        leftIcon != null && <RNView style={{ marginRight: 8 }}>{leftIcon}</RNView>
      )}
      <RNText style={textStyle} numberOfLines={1}>
        {label}
      </RNText>
      {!loading && rightIcon != null && (
        <RNView style={{ marginLeft: 8 }}>{rightIcon}</RNView>
      )}
    </AnimatedPressable>
  );
});