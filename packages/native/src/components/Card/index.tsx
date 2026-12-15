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
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";

/** Variantes de card (M3 define apenas estas quatro — id. web). */
export type CardVariantNamesTypes = "elevated" | "filled" | "tonal" | "outlined";

/** `DimensionProps` → estilo RN (apenas valores numéricos/px se aplicam). */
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
  /** Variante visual. Padrão: `"filled"`. */
  variant?: CardVariantNamesTypes;
  /** Dimensões customizadas do container (apenas números = px em RN). */
  dimension?: DimensionProps;
  /** Desabilita o card (opacidade M3 e interação desligada). */
  disabled?: boolean;
  /** Título exibido no topo do card. */
  title?: React.ReactNode;
  /**
   * Cor do card nas variantes `filled`/`tonal`. Padrão: `"primary"`.
   */
  color?: ColorNamesTypes;
  /** Escala de espaçamento/raio/tipografia. Padrão: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
  /** Conteúdo à esquerda (ex.: ícone), com respiro de 8px. */
  leftIcon?: React.ReactNode;
  /** Conteúdo à direita (ex.: ícone), com respiro de 8px. */
  rightIcon?: React.ReactNode;
  /** Conteúdo do card. */
  children?: React.ReactNode;
  /** Pressionado (só com card interativo e não desabilitado). */
  onClick?: () => void;
  /** Estilo adicional do container. */
  style?: StyleProp<ViewStyle>;
  // Obs.: `titleAs` e `className` do Card web foram removidos — em RN não há
  // tags de heading nem classes CSS; o título é renderizado como texto com a
  // tipografia M3 `title-medium`.
}

const FALLBACK = {
  primary: "#6750a4",
  onPrimary: "#ffffff",
  onSurface: "#1d1b20",
  outline: "#79747e",
  surfaceContainerHigh: "#ece6f0",
  shadow: "#000000",
};

/** Estilo base do container conforme a variante (cores literais do tema). */
function cardVariantStyle(
  variant: CardVariantNamesTypes,
  color: ColorNamesTypes,
  theme: object | undefined,
): { container: ViewStyle; fg: string } {
  const scheme = theme ?? {};
  const onSurface = resolveThemeColor(scheme, "onSurface") ?? FALLBACK.onSurface;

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
  // Outlined: fundo transparente + borda `outline` (o web usa 2px;
  // em RN 1px mantém o hairline legível sem exagerar o container).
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
 * Card — container Material 3, espelhando o Card web.
 *
 * Quando `onClick` é informado, o container vira `Pressable` interativo.
 *
 * @example
 * ```tsx
 * <Card variant="elevated" title="Perfil">Conteúdo</Card>
 * <Card variant="outlined" onClick={open}>Toque aqui</Card>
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
    () => cardVariantStyle(variant, color, theme),
    [variant, color, theme],
  );

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(() => {
    const [py, px] = getPadding(padding);
    return {
      flexDirection: "column",
      borderRadius: SHAPE_RADII[padding],
      paddingVertical: py,
      paddingHorizontal: px,
      ...(disabled ? { opacity: 0.38 } : {}),
      ...variantStyle,
      ...resolveDimension(dimension),
    };
  }, [disabled, variantStyle, padding, dimension]);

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

  // Pressable só quando o card é clicável e ativo — cards estáticos nem
  // pagam o custo do touch responder.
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