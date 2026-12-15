"use client";

import React from "react";
import styles from "./Divider.module.css";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";
import type { ColorNamesTypes } from "uni-ui-core";
import type { PaddingSizeNamesTypes } from "uni-ui-core";

/**
 * Orientação do Divider (Material 3):
 * - `horizontal` — linha horizontal (padrão)
 * - `vertical`   — linha vertical
 */
export type DividerOrientation = "horizontal" | "vertical";

/**
 * Variante de largura (Material 3):
 * - `full`        — ocupa 100% da largura
 * - `inset`       — margem esquerda de 16px (padrão em listas)
 * - `middle-inset`— margens de 16px em ambos os lados
 */
export type DividerWidth = "full" | "inset" | "middle-inset";

export interface DividerProps {
  /**
   * Dimensões do elemento. Em `orientation="horizontal"` a espessura da
   * linha é controlada por `thickness` — use `dimension.height` apenas se
   * quiser sobrescrevê-la conscientemente.
   */
  dimension?: DimensionProps;
  /** Cor da linha (token M3). Padrão: `undefined` (outline-variant). */
  color?: ColorNamesTypes;
  /** Orientação. Padrão: `"horizontal"`. */
  orientation?: DividerOrientation;
  /** Variante de largura. Padrão: `"full"`. */
  width?: DividerWidth;
  /**
   * Espessura da linha em px. Padrão: `1` (spec M3: 1dp).
   * Extensão da lib — a spec define espessura fixa; valores < 1 são
   * normalizados para 1.
   */
  thickness?: number;
  /** Escala de respiro ao redor da linha. Padrão: `"extra_small"` (10px). */
  padding?: PaddingSizeNamesTypes;

  /** Classe CSS adicional. */
  className?: string;
}

/**
 * Divider — linha fina que agrupa conteúdo em listas ou containers (Material 3).
 *
 * Suporta orientação horizontal e vertical, três variantes de largura
 * (`full`, `inset`, `middle-inset`) e cores de destaque.
 *
 * Decorativo por padrão (`aria-hidden`): separação visual não precisa de
 * semântica extra; separadores "significativos" devem viver em contexto
 * que já os anuncie (ex.: listas).
 *
 * @example
 * ```tsx
 * <Divider />
 * <Divider orientation="vertical" />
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
  className,
}: DividerProps) {
  // Mesma escala do Button/Card: a classe global `padding-*` define
  // --padding-y/--padding-x, consumidos pelo CSS como respiro da linha.
  const classes = [
    styles.divider,
    styles[orientation],
    styles[width],
    `padding-${padding}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const styleVars = {
    ...resolveDimensionStyle(dimension ?? {}),
    // Só injeta a var quando desvia do padrão (1px do CSS).
    ...(thickness !== 1
      ? { "--divider-thickness": `${Math.max(1, thickness)}px` }
      : {}),
    // Qualquer token M3 vale como cor: resolve direto a variável do tema
    // (mesmo padrão de cores via CSS vars do Button/Card).
    ...(color ? { "--divider-color": `var(--md-sys-color-${color})` } : {}),
  } as React.CSSProperties;

  return <hr className={classes} style={styleVars} aria-hidden="true" />;
});