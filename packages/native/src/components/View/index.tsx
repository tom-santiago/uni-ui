import React from "react";
import { View as RNView, type ViewProps as RNViewProps, type StyleProp, type ViewStyle } from "react-native";

import type { DimensionProps, ViewPosition } from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { resolveThemeColor } from "../../theme/themeColors";

export type ViewDirection = "row" | "column";

export interface ViewProps extends RNViewProps {
  /**
   * Main axis direction (default: `column`, same as React Native).
   */
  direction?: ViewDirection;
  /** Space share on the PARENT main axis (RN model: `flex: N`). */
  flex?: number;
  /** Space (px) between children. */
  gap?: number;
  /** When `true`, children wrap to the next line when they do not fit. */
  wrap?: boolean;
  /**
   * Background color by M3 theme name (e.g. "primary", "surface").
   * Resolves via `useTheme()` — requires an ancestor `ThemeProvider`.
   */
  color?: string;
  /**
   * Child alignment in absolute terms (top/center/bottom,
   * left/center/right) — same API as web View.
   */
  position?: ViewPosition;
  /** Vertical padding (px). */
  paddingVertical?: number;
  /** Horizontal padding (px). */
  paddingHorizontal?: number;
  /** Dimensions (number = px; limits with RN names). */
  dimension?: DimensionProps;
}

// Absolute value → FlexLayout alignment, per axis.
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
 * View — unified layout component, API identical to web View
 * (which mirrors React Native's `<View>`).
 *
 * @example
 * ```tsx
 * <View direction="column" gap={16} paddingHorizontal={24} flex={1}>
 *   <Text>Content</Text>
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
      // !== undefined preserves gap={0}/flex={0}.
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
