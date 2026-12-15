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
 * Variantes tipográficas — mesma API do Text web, mapeada para a escala
 * tipográfica M3 (`TYPE_SCALE` do core).
 */
export type TextVariant = TypeRole;

/**
 * Cores de texto — nomes amigáveis resolvidos via `useTheme()`.
 * - `default` — cor principal do texto (`onSurface`/`onBackground`)
 * - `muted`   — texto atenuado (`onSurfaceVariant`)
 */
export type TextColor =
  | "default"
  | "primary"
  | "secondary"
  | "tertiary"
  | "error"
  | "muted"
  | "inherit";

/** Alinhamento do texto. */
export type TextAlign = "left" | "center" | "right" | "justify";
export type NativeTextAlign = "auto" | "left" | "center" | "right" | "justify";

/** Configuração de aparência agrupada do Text (mesma API do web). */
export interface TextAppearance {
  /** Variante tipográfica. Padrão: `"body-medium"`. */
  variant?: TextVariant;
  /** Cor do texto. Padrão: `"default"`. */
  color?: TextColor;
  /** Alinhamento. */
  align?: TextAlign;
}

export interface TextProps extends RNTextProps {
  /** Configuração de aparência agrupada (variant, color, align). */
  appearance?: TextAppearance;
}

const ALIGN_MAP: Record<TextAlign, NativeTextAlign> = {
  left: "left",
  center: "center",
  right: "right",
  justify: "justify",
};

/** Nome amigável → chave do esquema de cores do tema. */
const COLOR_KEYS: Partial<Record<TextColor, string>> = {
  default: "onSurface",
  primary: "primary",
  secondary: "secondary",
  tertiary: "tertiary",
  error: "error",
  muted: "onSurfaceVariant",
};

/**
 * Text — texto com variantes tipográficas M3, cores do tema e alinhamento.
 * API idêntica ao Text web (variantes M3 na forma `body-medium` etc.).
 *
 * @example
 * ```tsx
 * <Text appearance={{ variant: "headline-small" }}>Título</Text>
 * <Text appearance={{ variant: "body-small", color: "muted" }}>auxiliar</Text>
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
      // O core usa `fontWeight: number` (formato CSS); o RN aceita a mesma
      // família de valores — o cast só alinha os tipos declarados.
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