import React from "react";
import {
  View as RNView,
  type ViewProps as RNViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

/**
 * Valor de espaço aceito pelo componente.
 * - `number`: interpretado como pixels (ex.: `16` → 16).
 */
export type SpaceValue = number;

/**
 * Cores nomeadas disponíveis para visualizar o espaço ocupado (mesmas
 * cores do Space web — apenas debug, fora de `color` o espaço é invisível).
 */
export type SpaceColor =
  | "red"
  | "blue"
  | "yellow"
  | "green"
  | "violet"
  | "orange"
  | "pink"
  | "cyan"
  | "gray"
  | (string & {});

const SPACE_COLORS: Record<string, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  yellow: "#eab308",
  green: "#22c55e",
  violet: "#8b5cf6",
  orange: "#f97316",
  pink: "#ec4899",
  cyan: "#06b6d4",
  gray: "#9ca3af",
};

/** Dimensões agrupadas do espaçador (mesma API do Space web). */
export interface SpaceSize {
  height?: number;
  width?: number;
}

export interface SpaceProps extends RNViewProps {
  /**
   * Dimensões do espaçador (altura e largura). O valor `0` é respeitado.
   */
  size?: SpaceSize;
  /** Cor de fundo para visualizar o tamanho do espaço (opcional). */
  color?: SpaceColor;
  flex?: number;
}

/**
 * Space — espaçador fixo entre elementos, mesma API do Space web.
 *
 * @example
 * ```tsx
 * <Space size={{ height: 16 }} />
 * <Space size={{ width: 8 }} color="red" />
 * ```
 */
export const Space = React.memo(function Space({
  size,
  color,
  flex,
  style,
  ...rest
}: SpaceProps) {
  const height = size?.height;
  const width = size?.width;

  const inlineStyle = React.useMemo<StyleProp<ViewStyle>>(() => {
    // `!= null` para que o valor 0 seja respeitado.
    return {
      ...(flex != null ? { flex } : {}),
      ...(height != null ? { height } : {}),
      ...(width != null ? { width } : {}),
      ...(color !== undefined
        ? { backgroundColor: SPACE_COLORS[color] ?? color }
        : {}),
      style,
    };
  }, [flex, height, width, color, style]);

  return <RNView style={inlineStyle} {...rest} />;
});