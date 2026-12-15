import React from "react";
import { View as RNView, type ViewProps as RNViewProps, type StyleProp, type ViewStyle } from "react-native";

import type { DimensionProps, ViewPosition } from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { resolveThemeColor } from "../../theme/themeColors";

export type ViewDirection = "row" | "column";

export interface ViewProps extends RNViewProps {
  /**
   * Direção do eixo principal (padrão: `column`, igual ao React Native).
   */
  direction?: ViewDirection;
  /** Proporção de espaço no eixo principal do PAI (modelo RN: `flex: N`). */
  flex?: number;
  /** Espaço (px) entre os filhos. */
  gap?: number;
  /** Quando `true`, os filhos quebram para a próxima linha quando não couberem. */
  wrap?: boolean;
  /**
   * Cor de fundo por nome de tema M3 (ex.: "primary", "surface").
   * Resolve via `useTheme()` — requer um `ThemeProvider` ancestor.
   */
  color?: string;
  /**
   * Alinhamento dos filhos em termos absolutos (top/center/bottom,
   * left/center/right) — mesma API do View web.
   */
  position?: ViewPosition;
  /** Respiro vertical (px). */
  paddingVertical?: number;
  /** Respiro horizontal (px). */
  paddingHorizontal?: number;
  /** Dimensões (número = px; limites com nomes do RN). */
  dimension?: DimensionProps;
}

// Valor absoluto → alinhamento FlexLayout, por eixo.
const MAIN_ALIGN: Record<string, ViewStyle["justifyContent"]> = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
};
const CROSS_ALIGN: Record<string, ViewStyle["alignItems"]> = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};

/**
 * View — componente de layout unificado, API idêntica ao View web
 * (que espelha o `<View>` do React Native).
 *
 * @example
 * ```tsx
 * <View direction="column" gap={16} paddingHorizontal={24} flex={1}>
 *   <Text>Conteúdo</Text>
 * </View>
 * ```
 */
export const View = React.memo(function View({
  children,
  direction = "column",
  flex,
  gap,
  wrap,
  color,
  position,
  paddingVertical,
  paddingHorizontal,
  dimension,
  style,
  ...rest
}: ViewProps) {
  const themeContext = useThemeOptional();

  const main =
    direction === "column" ? position?.vertical : position?.horizontal;
  const cross =
    direction === "column" ? position?.horizontal : position?.vertical;

  const inlineStyle = React.useMemo<StyleProp<ViewStyle>>(() => {
    const { width, height, minWidth, maxWidth, minHeight, maxHeight } =
      dimension ?? {};

    return {
      flexDirection: direction,
      // !== undefined preserva gap={0}/flex={0}.
      ...(flex !== undefined ? { flex } : {}),
      ...(gap !== undefined ? { gap } : {}),
      ...(wrap ? { flexWrap: "wrap" } : {}),
      ...(main !== undefined ? { justifyContent: MAIN_ALIGN[main] } : {}),
      ...(cross !== undefined ? { alignItems: CROSS_ALIGN[cross] } : {}),
      ...(paddingVertical !== undefined ? { paddingVertical } : {}),
      ...(paddingHorizontal !== undefined ? { paddingHorizontal } : {}),
      ...(color !== undefined && themeContext
        ? { backgroundColor: resolveThemeColor(themeContext.theme, color) }
        : {}),
      ...(width !== undefined ? { width } : {}),
      ...(height !== undefined ? { height } : {}),
      ...(minWidth !== undefined ? { minWidth } : {}),
      ...(maxWidth !== undefined ? { maxWidth } : {}),
      ...(minHeight !== undefined ? { minHeight } : {}),
      ...(maxHeight !== undefined ? { maxHeight } : {}),
      style,
    };
  }, [direction, flex, gap, wrap, color, themeContext, main, cross, paddingVertical, paddingHorizontal, dimension?.width, dimension?.height, dimension?.minWidth, dimension?.maxWidth, dimension?.minHeight, dimension?.maxHeight, style]);

  return (
    <RNView style={inlineStyle} {...rest}>
      {children}
    </RNView>
  );
});
