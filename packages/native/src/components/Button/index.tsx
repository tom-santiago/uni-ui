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
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";

export type ButtonVariantNamesTypes =
  | "elevated"
  | "filled"
  | "tonal"
  | "outlined"
  | "text";

// Papel tipográfico por escala de padding — mesma regra do `getTypographyClass`
// do web (`utils/sizeClasses.ts`).
const TYPOGRAPHY_ROLE: Record<PaddingSizeNamesTypes, keyof typeof TYPE_SCALE> = {
  extra_small: "label-small",
  small: "label-small",
  medium: "label-medium",
  large: "label-large",
  extra_large: "label-large",
};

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

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface ButtonProps {
  /** Variante visual M3. Padrão: `"filled"`. */
  variant?: ButtonVariantNamesTypes;
  /** Token de cor de destaque do tema. Padrão: `"primary"`. */
  color?: ColorNamesTypes;
  /** Desabilita o botão (opacidade M3 + sem interação). */
  disabled?: boolean;
  /** Mostra o indicador de carregamento e bloqueia a interação. */
  loading?: boolean;
  /** Conteúdo de texto do botão. */
  label: React.ReactNode;
  /** Escala de respiro/raio/tipografia. Padrão: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
  /** Dimensões do botão (apenas números = px em RN). */
  dimension?: DimensionProps;
  /** Ícone/conteúdo à esquerda do rótulo. */
  leftIcon?: React.ReactNode;
  /** Ícone/conteúdo à direita do rótulo. */
  rightIcon?: React.ReactNode;
  /** Chamado ao pressionar (nunca dispara com `disabled`/`loading`). */
  onClick?: () => void;
  /** Estilo adicional do container. */
  style?: StyleProp<ViewStyle>;
  // Obs.: a prop `type` ("submit"/"reset"/"button") do Button web foi removida —
  // em RN não existe botão com submit automático. O gating por validade é
  // feito pelo consumidor com `useFormContext().isValid`.
}

// Fallbacks M3 (esquema "light") para uso fora de um ThemeProvider.
const FALLBACK = {
  primary: "#6750a4",
  onPrimary: "#ffffff",
  outline: "#79747e",
  surfaceContainerHigh: "#ece6f0",
  shadow: "#000000",
};

/** Cor do par de contraste conforme a variante (undefined quando transparente). */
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
  // outlined / text: fundo transparente, destaque na cor do token.
  return {
    transparent: true,
    fg: resolveThemeColor(scheme, color) ?? FALLBACK.primary,
  };
}

/** Fallback do par quando o tema não resolve o token tonal/base. */
function resolveThemeColorFallback(color: ColorNamesTypes, theme: object): string {
  return resolveThemeColor(theme, color) ?? FALLBACK.primary;
}

/**
 * Button — botão Material 3 para React Native, espelhando o Button web.
 *
 * Feedback de pressão por opacidade (o ripple web não existe em RN);
 * `loading` troca o `leftIcon` pelo indicador e bloqueia o toque.
 *
 * @example
 * ```tsx
 * <Button label="Salvar" variant="filled" onClick={save} />
 * <Button label="Excluir" variant="text" color="error" disabled />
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

  // Feedback de pressão: opacidade 0.7 enquanto pressionado.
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
    return {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: SHAPE_RADII[padding],
      paddingVertical: py,
      paddingHorizontal: px,
      backgroundColor: pair.transparent ? "transparent" : pair.bg,
      ...(variant === "outlined"
        ? {
            borderWidth: 2,
            borderColor:
              resolveThemeColor(theme ?? {}, "outline") ?? FALLBACK.outline,
          }
        : {}),
      ...(variant === "elevated"
        ? getNativeShadowStyle(
            1,
            resolveThemeColor(theme ?? {}, "shadow") ?? FALLBACK.shadow,
          )
        : {}),
      ...resolveDimension(dimension),
    };
  }, [variant, pair, theme, padding, dimension]);

  const textStyle = React.useMemo<StyleProp<TextStyle>>(() => {
    const type = TYPE_SCALE[TYPOGRAPHY_ROLE[padding]];
    return {
      fontSize: type.fontSize,
      lineHeight: type.lineHeight,
      letterSpacing: type.letterSpacing,
      // `fontWeight` do core é número (formato CSS); RN aceita a mesma família.
      fontWeight: type.fontWeight as TextStyle["fontWeight"],
      color: pair.fg,
    };
  }, [padding, pair.fg]);

  const iconColor = pair.fg ?? FALLBACK.onPrimary;

  return (
    <AnimatedPressable
      style={[
        containerStyle,
        { opacity: disabled ? 0.38 : (pressValue as unknown as ViewStyle["opacity"]) },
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