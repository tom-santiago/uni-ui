import React from "react";
import {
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

/** Card variants (M3 defines only these four — same as web). */
export type CardVariantNamesTypes = "elevated" | "filled" | "tonal" | "outlined";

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

export interface CardProps {
  /** Visual variant. Default: `"filled"`. */
  variant?: CardVariantNamesTypes;
  /** Custom container dimensions (numbers = px only in RN). */
  dimension?: DimensionProps;
  /** Disables the card (M3 opacity and interaction off). */
  disabled?: boolean;
  /** Title shown at the top of the card. */
  title?: React.ReactNode;
  /**
   * Card color in the `filled`/`tonal` variants. Default: `"primary"`.
   */
  color?: ColorNamesTypes;
  /** Spacing/radius/typography scale. Default: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
  /** Content on the left (e.g. icon), with 8px padding. */
  leftIcon?: React.ReactNode;
  /** Content on the right (e.g. icon), with 8px padding. */
  rightIcon?: React.ReactNode;
  /** Card content. */
  children?: React.ReactNode;
  /** Pressed (only with an interactive, non-disabled card). */
  onClick?: () => void;
  /** Extra container style. */
  style?: StyleProp<ViewStyle>;
  // Note: web Card's `titleAs` and `className` were removed — RN has no
  // heading tags or CSS classes; the title renders as text with the M3
  // `title-medium` typography.
}

const FALLBACK = {
  primary: LIGHT.primary,
  onPrimary: LIGHT.onPrimary,
  onSurface: LIGHT.onSurface,
  outline: LIGHT.outline,
  outlineVariant: LIGHT.outlineVariant,
  surfaceContainerHigh: LIGHT.surfaceContainerHigh,
  surfaceContainerHighest: LIGHT.surfaceContainerHighest,
  shadow: LIGHT.shadow,
};

/** Base container style per variant (literal theme colors). */
function cardVariantStyle(
  variant: CardVariantNamesTypes,
  color: ColorNamesTypes,
  theme: object | undefined,
  disabled = false,
): { container: ViewStyle; fg: string } {
  const scheme = theme ?? {};
  const onSurface = resolveThemeColor(scheme, "onSurface") ?? FALLBACK.onSurface;

  // Disabled: background surface-container-highest, text outline,
  // outlined border outline-variant (mirrors web disabled rules).
  if (disabled) {
    return {
      container: {
        backgroundColor:
          resolveThemeColor(scheme, "surface-container-highest") ??
          FALLBACK.surfaceContainerHighest,
        ...(variant === "outlined"
          ? {
              borderWidth: 1,
              borderColor:
                resolveThemeColor(scheme, "outline-variant") ??
                FALLBACK.outlineVariant,
            }
          : {}),
      },
      fg: resolveThemeColor(scheme, "outline") ?? FALLBACK.outline,
    };
  }

  if (variant === "filled" || variant === "tonal") {
    const pair = resolveThemeColorPair(scheme, color, variant === "tonal");
    return {
      container: {
        backgroundColor: pair?.bg ?? FALLBACK.primary,
      },
      fg: pair?.fg ?? FALLBACK.onPrimary,
    };
  }
  if (variant === "elevated") {
    return {
      container: {
        backgroundColor:
          resolveThemeColor(scheme, "surface-container-high") ??
          FALLBACK.surfaceContainerHigh,
        ...getNativeShadowStyle(
          1,
          resolveThemeColor(scheme, "shadow") ?? FALLBACK.shadow,
        ),
      },
      fg: onSurface,
    };
  }
  // Outlined: transparent background + `outline` border (web uses 2px;
  // in RN 1px keeps the hairline legible without exaggerating the container).
  return {
    container: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: resolveThemeColor(scheme, "outline") ?? FALLBACK.outline,
    },
    fg: onSurface,
  };
}

/**
 * Card — Material 3 container, mirroring web Card.
 *
 * When `onClick` is provided, the container becomes an interactive
 * `Pressable`.
 *
 * @example
 * ```tsx
 * <Card variant="elevated" title="Profile">Content</Card>
 * <Card variant="outlined" onClick={open}>Tap here</Card>
 * ```
 */
export const Card = React.memo(function Card({
  children,
  title,
  disabled = false,
  onClick,
  dimension,
  variant = "filled",
  color = "primary",
  padding = "extra_small",
  leftIcon,
  rightIcon,
  style,
}: CardProps) {
  const theme = useThemeOptional()?.theme as object | undefined;
  const interactive = Boolean(onClick) && !disabled;

  const { container: variantStyle, fg } = React.useMemo(
    () => cardVariantStyle(variant, color, theme, disabled),
    [variant, color, theme, disabled],
  );

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(() => {
    const [py, px] = getPadding(padding);
    return {
      flexDirection: "column",
      borderRadius: SHAPE_RADII[padding],
      paddingVertical: py,
      paddingHorizontal: px,
      ...variantStyle,
      ...resolveDimension(dimension),
    };
  }, [variantStyle, padding, dimension]);

  const titleStyle = React.useMemo<StyleProp<TextStyle>>(() => {
    const type = TYPE_SCALE["title-medium"];
    return {
      marginBottom: 8,
      fontSize: type.fontSize,
      lineHeight: type.lineHeight,
      letterSpacing: type.letterSpacing,
      fontWeight: type.fontWeight as TextStyle["fontWeight"],
      color: fg,
    };
  }, [fg]);

  const bodyStyle = React.useMemo<StyleProp<ViewStyle>>(
    () => ({
      flexDirection: "row",
      alignItems: "center",
    }),
    [],
  );

  const content =
    leftIcon != null || rightIcon != null ? (
      <RNView style={bodyStyle}>
        {leftIcon != null && <RNView style={{ marginRight: 8 }}>{leftIcon}</RNView>}
        {children}
        {rightIcon != null && <RNView style={{ marginLeft: 8 }}>{rightIcon}</RNView>}
      </RNView>
    ) : (
      children
    );

  const inner = (
    <>
      {title != null && <RNText style={titleStyle}>{title}</RNText>}
      {content}
    </>
  );

  // Pressable only when the card is clickable and active — static cards
  // do not even pay the cost of touch response.
  if (onClick) {
    return (
      <Pressable
        style={[containerStyle, style]}
        disabled={!interactive}
        onPress={onClick}
        accessibilityRole={interactive ? "button" : undefined}
      >
        {inner}
      </Pressable>
    );
  }

  return <RNView style={[containerStyle, style]}>{inner}</RNView>;
});