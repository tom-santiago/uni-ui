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
import {
  resolveThemeColor,
  resolveThemeColorPair,
} from "../../theme/themeColors";

/**
 * CheckBox — seguindo o Material 3 (M3) do Google (port do componente web).
 *
 * Geometria espelha o `CheckBox.module.css`: caixa 18x18px com borda de
 * 2px e raio 2px, check (barra em "L" de 10x6px rotacionada de -45°) e
 * traço indeterminado (10x2px). A linha ocupa no mínimo 40px de altura
 * (alvo de toque M3), como no MDK/MDW.
 *
 * Estados visuais:
 * - unchecked: caixa vazia com borda
 * - checked: caixa preenchida com checkmark (par de contraste on-*)
 * - indeterminate: caixa preenchida com traço horizontal
 * - disabled: opacidade reduzida em qualquer estado
 *
 * Diferenças em relação ao web:
 * - As props `id` e `className` foram removidas (conceitos de DOM/CSS,
 *   sem equivalente em React Native).
 * - `checked` aceita `undefined`: sem o valor, o componente controla o
 *   estado internamente (não controlado); com o valor, controlado.
 * - O check/traço são desenhados com Views pura (truque de bordas +
 *   rotação), sem SVG. Transições de escala/fade do CSS são omitidas.
 *
 * Acessibilidade:
 * - `Pressable` com `accessibilityRole="checkbox"` e estado
 *   `checked` ("mixed" quando indeterminado) + `disabled`.
 */
export interface CheckBoxProps {
  /** Dimensões customizadas do contêiner. */
  dimension?: DimensionProps;
  /** Desabilita o CheckBox. */
  disabled?: boolean;
  /** Rótulo exibido ao lado da caixa. */
  label?: React.ReactNode;
  /** Cor de destaque da caixa (padrão `"primary"`). */
  color?: ColorNamesTypes;
  /** Estado indeterminado (traço em vez de check). */
  indeterminate?: boolean;
  /** Estado marcado. Quando omitido, o estado é controlado internamente. */
  checked?: boolean;
  /** Chamado quando o estado muda. */
  onChange?: (checked: boolean) => void;
  /** Espaço entre a caixa e o rótulo (px). Padrão: 12. */
  gap?: number;
  /** Estilo adicional aplicado ao contêiner. */
  style?: StyleProp<ViewStyle>;
}

// ── Geometria (CheckBox.module.css) ─────────────────────────
const BOX_SIZE = 18;
const BORDER_WIDTH = 2;
const BORDER_RADIUS = 2;
const TOUCH_MIN_HEIGHT = 40;
const H_PADDING = 4;
const MARK_WIDTH = 10;
const MARK_HEIGHT = 6;

/** Converte dimensões do core para estilos do RN (número = dp; "%" preservado). */
function toRNDimension(
  value: number | string | undefined,
): number | string | undefined {
  if (value == null) return undefined;
  if (typeof value === "number") return value;
  return value.endsWith("%") ? value : undefined;
}

/**
 * CheckBox — caixa de seleção M3 com rótulo, suporte a indeterminado e
 * modo controlado/não controlado.
 *
 * @example
 * ```tsx
 * <CheckBox label="Aceito os termos" onChange={(c) => set(c)} />
 * <CheckBox checked={ok} onChange={setOk} color="error" />
 * <CheckBox indeterminate checked label="Seleção parcial" />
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

  // Controle não controlado quando `checked` não é informado.
  const [internalChecked, setInternalChecked] = React.useState(false);
  const isControlled = typeof checked === "boolean";
  const isChecked = isControlled ? checked : internalChecked;

  // Accent e par de contraste (accent → on-*), como no web.
  const accent = theme ? resolveThemeColor(theme, color) : undefined;
  const pair = theme ? resolveThemeColorPair(theme, color) : undefined;
  const accentColor = pair?.bg ?? accent ?? theme?.primary;
  const markColor = pair?.fg ?? theme?.onPrimary;
  // Unchecked: caixa vazia com borda na cor de destaque (mesma ideia do CSS).
  const borderColor = accentColor;
  const labelColor = disabled
    ? (theme?.onSurfaceVariant ?? theme?.onSurface)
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
          backgroundColor: filled ? accentColor : "transparent",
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
              // Compensa o deslocamento óptico do "L" rotacionado
              // (mesmo ajuste do CSS do web).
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