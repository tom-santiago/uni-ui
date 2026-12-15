"use client";

import React from "react";
import styles from "./Space.module.css";

/**
 * Valor de espaço aceito pelo componente.
 * - `number`: interpretado como pixels (ex.: `16` → `16px`).
 * - `string`: interpretado como valor flexível (ex.: `"1"`, `"1 1 0"`, `"1fr"`).
 */
export type SpaceValue = number | string;

/**
 * Cores nomeadas disponíveis para visualizar o espaço ocupado.
 * Também é possível passar qualquer valor CSS de cor (ex.: `"#ff00aa"`).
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

/**
 * Mapa de cores nomeadas → valor CSS.
 * Usado apenas para visualizar o tamanho do espaçador (background-color).
 */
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

/**
 * Dimensões agrupadas do espaçador (altura e largura em pixels).
 */
export interface SpaceSize {
  height?: number;
  width?: number;
}

export interface SpaceProps {
  /**
   * Dimensões do espaçador (altura e largura em pixels).
   * O valor `0` é respeitado (ocupa zero de altura/largura).
   */
  size?: SpaceSize;
  /**
   * Cor de fundo para visualizar o tamanho do espaço (opcional).
   * Aceita cores nomeadas (`"red"`, `"blue"`, `"yellow"`, `"green"`,
   * `"violet"`, `"orange"`, `"pink"`, `"cyan"`, `"gray"`) ou qualquer
   * valor CSS de cor (ex.: `"#ff00aa"`). Quando ausente, o espaçador
   * permanece invisível.
   */
  color?: SpaceColor;
  /** Classe CSS adicional aplicada ao espaçador. */
  className?: string;
  flex?: number;
}
export const Space: React.FC<SpaceProps> = ({
  size,
  color,
  className,
  flex,
}) => {
  const height = size?.height;
  const width = size?.width;

  const style: React.CSSProperties = {};

  // Cor de fundo (opcional): resolve cores nomeadas via mapa,
  // caso contrário usa o valor CSS informado diretamente.
  if (color !== undefined) {
    style.backgroundColor = SPACE_COLORS[color] ?? color;
  }

  // Comparação com `!= null` para que o valor 0 seja respeitado
  // (ex.: `<Space height={0} />` ocupa zero de altura).
  if (flex != null) style.flex = flex;
  if (height != null) style.height = `${height}px`;
  if (width != null) style.width = `${width}px`;

  // Com `color` definido, garante visibilidade: cada dimensão não
  // definida recebe um piso de 4px para o espaçador aparecer.
  if (color !== undefined) {
    if (width == null) style.minWidth = "4px";
    if (height == null) style.minHeight = "4px";
  }

  const classes = [styles["uni-space"], className].filter(Boolean).join(" ");

  return <div className={classes} style={style} aria-hidden="true" />;
};
