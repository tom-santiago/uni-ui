import React from "react";
import {
  View as RNView,
  type ViewProps as RNViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

/**
 * Spacer value accepted by the component.
 * - `number`: interpreted as pixels (e.g. `16` → 16).
 */
export type SpaceValue = number;

/**
 * Named colors available to visualize the occupied space (same colors as
 * web Space — debug only; without `color` the spacer is invisible).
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

/** Grouped spacer dimensions (same API as web Space). */
export interface SpaceSize {
  height?: number;
  width?: number;
}

export interface SpaceProps extends RNViewProps {
  /**
   * Spacer dimensions (height and width). The value `0` is respected.
   */
  size?: SpaceSize;
  /** Background color to visualize the spacer size (optional). */
  color?: SpaceColor;
  flex?: number;
}

/**
 * Space — fixed spacer between elements, same API as web Space.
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
    // `!= null` so the value 0 is respected.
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