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
import { resolveThemeColor } from "../../theme/themeColors";

/**
 * Aparência agrupada do Radio — mesma API do web
 * (definida no arquivo do componente no web).
 */
export interface RadioAppearanceProps {
  /** Escala do círculo. Padrão: "medium" (18px). */
  size?: SizesNamesTypes;
  /** Cor de destaque (atalho para `color`). */
  background?: AccentColorNamesTypes;
}

/**
 * Radio — seguindo o Material 3 (M3) do Google (port do componente web).
 *
 * Geometria espelha o `Radio.module.css`: círculo de 18x18px (token por
 * `appearance.size`: extra_small 14/9, small 16/10, medium 18/12,
 * large 21/14, extra_large 24/16 — círculo/ponto), borda de 2px e ponto
 * central quando selecionado.
 *
 * Estados visuais:
 * - unselected: círculo vazio com borda
 * - selected: círculo com ponto central na cor de destaque
 * - disabled: opacidade reduzida em qualquer estado
 *
 * Diferenças em relação ao web:
 * - A prop `shadow` foi removida: sombras nativas em RN vêm do tema/
 *   elevation do próprio componente, não de uma prop de sombra.
 * - O resto dos atributos de `<input>` do web (`className`, `id`, `...rest`)
 *   foi removido — sem equivalente em React Native.
 * - `checked` aceita `undefined` (não controlado); com valor, controlado.
 *
 * Acessibilidade:
 * - `Pressable` com `accessibilityRole="radio"` e estado `checked`
 *   + `disabled`.
 */
export interface RadioProps {
  /** Texto exibido ao lado do círculo. */
  label?: React.ReactNode;
  /** Cor de destaque (atalho para `appearance.background`). Padrão: "primary". */
  color?: AccentColorNamesTypes;
  /** Valor do radio (usado em grupos). */
  value?: string;
  /** Estado marcado. Quando omitido, o estado é controlado internamente. */
  checked?: boolean;
  /** Desabilita o Radio. */
  disabled?: boolean;
  /** Chamado com o novo valor (boolean) ao selecionar. */
  onChange?: (checked: boolean) => void;
  /** Espaço entre o círculo e o rótulo (px). Padrão: 12. */
  gap?: number;
  /** Configuração de aparência agrupada (tamanho e cor de destaque). */
  appearance?: RadioAppearanceProps;
  /** Aparência do texto (cor, peso e tamanho). */
  text?: TextAppearanceProps;
  /** Aparência da borda (cor, estilo e largura). */
  border?: BorderAppearanceProps;
  /** Dimensões customizadas do contêiner. */
  dimension?: DimensionProps;
  /** Estilo adicional aplicado ao contêiner. */
  style?: StyleProp<ViewStyle>;
}

/** Círculo/ponto (px) por escala de tamanho — Radio.module.css. */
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

/** Largura da borda padrão do círculo (Radio.module.css). */
const DEFAULT_BORDER_WIDTH = 2;

/**
 * Variantes de destaque do CSS → token do tema (mesma remapeagem do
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

/** `text.color` (web) → token do tema por nome. */
const TEXT_COLOR_TOKEN: Record<TextColorNamesTypes, string> = {
  primary: "onSurface",
  secondary: "onSurfaceVariant",
  tertiary: "onSurfaceVariant",
  disabled: "onSurface",
};

/** Converte dimensões do core para estilos do RN (número = dp; "%" preservado). */
function toRNDimension(
  value: number | string | undefined,
): number | string | undefined {
  if (value == null) return undefined;
  if (typeof value === "number") return value;
  return value.endsWith("%") ? value : undefined;
}

/**
 * Radio — botão de opção M3 com rótulo e modos controlado/não controlado.
 *
 * @example
 * ```tsx
 * <Radio label="Plano mensal" checked={plan === "monthly"} onChange={() => set("monthly")} />
 * <Radio label="Grande" appearance={{ size: "large" }} color="error" />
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

  // Controle não controlado quando `checked` não é informado.
  const [internalChecked, setInternalChecked] = React.useState(false);
  const isControlled = typeof checked === "boolean";
  const isChecked = isControlled ? checked : internalChecked;

  const sizeName: SizesNamesTypes = appearance?.size ?? "medium";
  const { circle: circleSize, dot: dotSize } = SIZE_TOKENS[sizeName];

  // `appearance.background` tem prioridade sobre o atalho `color` (web).
  const accentName = appearance?.background ?? color;
  const accent = theme
    ? resolveThemeColor(theme, ACCENT_TOKEN[accentName])
    : undefined;
  const accentColor = accent ?? theme?.primary;

  // Borda: prop `border` quando informada, senão outline de 2px do CSS.
  const borderWidth = border?.width ?? DEFAULT_BORDER_WIDTH;
  const borderColor =
    (border?.color
      ? theme
        ? resolveThemeColor(theme, border.color === "notFocus" ? "outline" : border.color)
        : undefined
      : undefined) ??
    (theme?.outline ?? accentColor);

  // Texto (Radio.module.css: 14px, onSurface).
  const textColor = text?.color
    ? (theme
        ? resolveThemeColor(theme, TEXT_COLOR_TOKEN[text.color])
        : undefined) ?? theme?.onSurface
    : theme?.onSurface;

  const handlePress = React.useCallback(() => {
    if (isChecked) return; // radio: seleção é unidirecional (como no input nativo)
    if (!isControlled) setInternalChecked(true);
    onChange?.(true);
  }, [isChecked, isControlled, onChange]);

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(
    () => [
      {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 4,
        // gap={0} é válido — só ignoramos `undefined`.
        gap,
        opacity: disabled ? 0.6 : 1,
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
      backgroundColor: isChecked ? accentColor : "transparent",
    }),
    [dotSize, accentColor, isChecked],
  );

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isChecked, disabled }}
      disabled={disabled}
      onPress={handlePress}
      // `value` não tem equivalente nativo; mantido no contrato da API.
      testID={value}
      style={containerStyle}
    >
      <View
        style={{
          width: circleSize,
          height: circleSize,
          borderWidth,
          // `border.style` da prop só tem efeito visual no web; RN só
          // suporta bordas sólidas — ignorado aqui.
          borderRadius: circleSize / 2,
          borderColor,
          backgroundColor: "transparent",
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
            // O core usa números de peso (formato CSS); o cast só alinha os tipos.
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