import React from "react";
import {
  View as RNView,
  type ViewProps as RNViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import type {
  ColorNamesTypes,
  DimensionProps,
  PaddingSizeNamesTypes,
} from "uni-ui-core";
import { getPadding } from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { resolveThemeColor } from "../../theme/themeColors";

/**
 * Orientação do Divider (Material 3) — mesma API do web.
 */
export type DividerOrientation = "horizontal" | "vertical";

/**
 * Variante de largura (Material 3) — mesma API do web.
 */
export type DividerWidth = "full" | "inset" | "middle-inset";

export interface DividerProps extends RNViewProps {
  /** Dimensões do elemento (número = px). */
  dimension?: DimensionProps;
  /** Cor da linha por nome de tema M3. Padrão: `outlineVariant`. */
  color?: ColorNamesTypes;
  /** Orientação. Padrão: `"horizontal"`. */
  orientation?: DividerOrientation;
  /** Variante de largura. Padrão: `"full"`. */
  width?: DividerWidth;
  /**
   * Espessura da linha (spec M3: 1dp). Valores < 1 são normalizados para 1.
   */
  thickness?: number;
  /** Escala de respiro ao redor da linha. Padrão: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
}

/** Margem (px) das variantes `inset`/`middle-inset` (spec M3: 16dp). */
const INSET = 16;

/**
 * Divider — linha fina que agrupa conteúdo em listas ou containers
 * (Material 3), mesma API do Divider web.
 *
 * @example
 * ```tsx
 * <Divider />
 * <Divider width="inset" color="primary" />
 * ```
 */
export const Divider = React.memo(function Divider({
  dimension,
  color,
  orientation = "horizontal",
  width = "full",
  thickness = 1,
  padding = "extra_small",
  style,
  ...rest
}: DividerProps) {
  const themeContext = useThemeOptional();

  const inlineStyle = React.useMemo<StyleProp<ViewStyle>>(() => {
    const vertical = orientation === "vertical";
    const line = Math.max(1, thickness);
    const [py, px] = getPadding(padding);
    const fallback =
      (themeContext?.theme as unknown as Record<string, string> | undefined)
        ?.outlineVariant ?? "#cac4d0";

    return {
      ...(vertical ? { width: line, height: "100%" } : { height: line, width: "100%" }),
      backgroundColor: color && themeContext
        ? resolveThemeColor(themeContext.theme, color) ?? fallback
        : fallback,
      alignSelf: vertical ? "stretch" : "stretch",
      ...(width === "inset" && !vertical ? { marginStart: INSET } : {}),
      ...(width === "middle-inset" && !vertical
        ? { marginStart: INSET, marginEnd: INSET }
        : {}),
      ...(vertical ? { marginVertical: py } : { marginVertical: py, marginHorizontal: px }),
      ...(dimension?.height !== undefined ? { height: dimension.height } : {}),
      ...(vertical && dimension?.width !== undefined
        ? { width: dimension.width }
        : {}),
      style,
    };
  }, [orientation, thickness, padding, width, color, themeContext, dimension?.height, dimension?.width, style]);

  return <RNView style={inlineStyle} {...rest} />;
});