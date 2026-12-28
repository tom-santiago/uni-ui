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
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor } from "../../theme/themeColors";

/**
 * Divider orientation (Material 3) — same API as web.
 */
export type DividerOrientation = "horizontal" | "vertical";

/**
 * Width variant (Material 3) — same API as web.
 */
export type DividerWidth = "full" | "inset" | "middle-inset";

export interface DividerProps extends RNViewProps {
  /** Element dimensions (number = px). */
  dimension?: DimensionProps;
  /** Line color by M3 theme name. Default: `outlineVariant`. */
  color?: ColorNamesTypes;
  /** Orientation. Default: `"horizontal"`. */
  orientation?: DividerOrientation;
  /** Width variant. Default: `"full"`. */
  width?: DividerWidth;
  /**
   * Line thickness (M3 spec: 1dp). Values < 1 are normalized to 1.
   */
  thickness?: number;
  /** Padding scale around the line. Default: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
}

/** Margin (px) for `inset`/`middle-inset` variants (M3 spec: 16dp). */
const INSET = 16;

/**
 * Divider — thin line that groups content in lists or containers
 * (Material 3), same API as web Divider.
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
        ?.outlineVariant ?? LIGHT.outlineVariant;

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