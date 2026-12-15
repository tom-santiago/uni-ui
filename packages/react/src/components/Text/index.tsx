"use client";

import React from "react";
import styles from "./Text.module.css";

/**
 * Variantes tipográficas (inspirado no Material UI Typography):
 * - h1–h6        — títulos
 * - subtitle1/2  — subtítulos
 * - body1/2      — texto de corpo
 * - caption      — texto auxiliar pequeno
 * - button       — rótulo de botão
 * - overline     — rótulo em caixa alta
 */
export type TextVariant =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "subtitle1"
  | "subtitle2"
  | "body1"
  | "body2"
  | "caption"
  | "button"
  | "overline";

/**
 * Cores de texto — remapeiam a variável de cor do tema.
 * - `default`  — texto principal do tema
 * - `muted`    — texto secundário / atenuado
 * - `inherit`  — herda a cor do elemento pai
 */
export type TextColor =
  | "default"
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "muted"
  | "inherit";

/** Alinhamento do texto. */
export type TextAlign = "left" | "center" | "right" | "justify";

/**
 * Configuração de aparência agrupada do Text.
 */
export interface TextAppearance {
  /** Variante tipográfica. Padrão: `"body1"`. */
  variant?: TextVariant;
  /** Cor do texto. Padrão: `"default"`. */
  color?: TextColor;
  /** Alinhamento. Padrão: `"left"`. */
  align?: TextAlign;
}

export interface TextProps {
  /** Conteúdo do texto. */
  children?: React.ReactNode;
  /**
   * Configuração de aparência agrupada (variant, color, align).
   */
  appearance?: TextAppearance;
  /**
   * Elemento HTML a renderizar.
   * Quando ausente, é derivado da variante (ex.: `h1` → `<h1>`, `body1` → `<p>`).
   */
  component?: React.ElementType;
  /** Evita que o texto quebre em múltiplas linhas (aplica ellipsis). */
  noWrap?: boolean;
  /** Adiciona margem inferior (gutter). */
  gutterBottom?: boolean;
  /** Renderiza como elemento de bloco (`display: block`). */
  displayBlock?: boolean;
  /** Classe CSS adicional. */
  className?: string;
}

/** Elemento HTML padrão para cada variante. */
const DEFAULT_ELEMENT: Record<TextVariant, React.ElementType> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  subtitle1: "h6",
  subtitle2: "h6",
  body1: "p",
  body2: "p",
  caption: "p",
  button: "span",
  overline: "span",
};

/**
 * Text — componente de texto com variantes tipográficas,
 * cores do tema e alinhamento (inspirado no Material UI Typography).
 *
 * @example
 * ```tsx
 * <Text appearance={{ variant: "h1" }}>Título</Text>
 * <Text appearance={{ variant: "body2", color: "muted" }}>Texto auxiliar</Text>
 * <Text appearance={{ variant: "overline", color: "primary" }}>RÓTULO</Text>
 * <Text component="span" appearance={{ variant: "button" }}>Rótulo de botão</Text>
 * ```
 */
export const Text: React.FC<TextProps> = ({
  children,
  appearance = { variant: "body1", color: "default", align: "left" },
  component,
  noWrap = false,
  gutterBottom = false,
  displayBlock = false,
  className = "",
}) => {
  const variant = appearance?.variant ?? "body1";
  const color = appearance?.color ?? "default";
  const align = appearance?.align ?? "left";

  const classes = [
    styles["uni-text"],
    styles[`uni-text-${variant}`],
    styles[`uni-text-${color}`],
    styles[`uni-text-align-${align}`],
    noWrap ? styles["uni-text-nowrap"] : "",
    gutterBottom ? styles["uni-text-gutter-bottom"] : "",
    displayBlock ? styles["uni-text-display-block"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const Tag = component ?? DEFAULT_ELEMENT[variant];

  return <Tag className={classes}>{children}</Tag>;
};
