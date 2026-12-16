import React from "react";
import {
  Text as RNText,
  type TextProps as RNTextProps,
  type StyleProp,
  type TextStyle,
} from "react-native";

import { getTypeStyle, type TypeRole } from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";

/**
 * Type variants — same API as web Text, mapped to the M3 type scale
 * (core's `TYPE_SCALE`).
 */
export type TextVariant = TypeRole;

/**
 * Text colors — friendly names resolved via `useTheme()`.
 * - `default` — main text color (`onSurface`/`onBackground`)
 * - `muted`   — dimmed text (`onSurfaceVariant`)
 */
export type TextColor =
  | "default"
  | "primary"
  | "secondary"
  | "tertiary"
  | "error"
  | "muted"
  | "inherit";

/** Text alignment. */
export type TextAlign = "left" | "center" | "right" | "justify";
export type NativeTextAlign = "auto" | "left" | "center" | "right" | "justify";

/** Grouped Text appearance config (same API as web). */
export interface TextAppearance {
  /** Type variant. Default: `"body-medium"`. */
  variant?: TextVariant;
  /** Text color. Default: `"default"`. */
  color?: TextColor;
  /** Alignment. */
  align?: TextAlign;
}

export interface TextProps extends RNTextProps {
  /** Grouped appearance config (variant, color, align). */
  appearance?: TextAppearance;
}

const ALIGN_MAP: Record<TextAlign, NativeTextAlign> = {
  left: "left",
  center: "center",
  right: "right",
  justify: "justify",
};

/** Friendly name → theme color scheme key. */
const COLOR_KEYS: Partial<Record<TextColor, string>> = {
  default: "onSurface",
  primary: "primary",
  secondary: "secondary",
  tertiary: "tertiary",
  error: "error",
  muted: "onSurfaceVariant",
};

/**
 * Text — text with M3 type variants, theme colors and alignment.
 * API identical to web Text (M3 variants like `body-medium` etc.).
 *
 * @example
 * ```tsx
 * <Text appearance={{ variant: "headline-small" }}>Title</Text>
 * <Text appearance={{ variant: "body-small", color: "muted" }}>helper</Text>
 * ```
 */
export const Text = React.memo(function Text({
  children,
  appearance = {},
  style,
  ...rest
}: TextProps) {
  const themeContext = useThemeOptional();
  const { variant = "body-medium", color = "default", align } = appearance;

  const inlineStyle = React.useMemo<StyleProp<TextStyle>>(() => {
    const typeStyle = getTypeStyle(variant);
    const colorKey = COLOR_KEYS[color];
    const resolvedColor =
      color === "inherit" || !colorKey || !themeContext
        ? undefined
        : (themeContext.theme as unknown as Record<string, string>)[colorKey];

    return {
      // Core uses `fontWeight: number` (CSS format); RN accepts the same
      // value family — the cast only aligns the declared types.
      ...typeStyle,
      fontWeight: typeStyle.fontWeight as TextStyle["fontWeight"],
      ...(resolvedColor ? { color: resolvedColor } : {}),
      ...(align ? { textAlign: ALIGN_MAP[align] } : {}),
      style,
    };
  }, [variant, color, align, themeContext, style]);

  return (
    <RNText style={inlineStyle} {...rest}>
      {children}
    </RNText>
  );
});