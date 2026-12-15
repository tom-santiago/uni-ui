"use client";

import React from "react";
import styles from "./Loading.module.css";

/**
 * Loading — indicador de carregamento.
 *
 * Tipos de animação disponíveis:
 * - `spinner` (padrão): o clássico círculo girando que tenta se fechar
 *   (arco parcial rotacionando).
 * - `dots`: três pontos pulsando em sequência.
 * - `bars`: três barras verticais pulsando em sequência.
 * - `ring`: anel com dois arcos girando em velocidades diferentes.
 * - `pulse`: círculo que pulsa (cresce e diminui).
 */
export type LoadingType = "spinner" | "dots" | "bars" | "ring" | "pulse";
export type LoadingSize = "small" | "medium" | "large";
export type LoadingColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "error"
  | "warning"
  | "info"
  | "success";

export interface LoadingOverlayConfig {
  /** Cor de fundo do overlay. Padrão: cor de fundo do tema. */
  color?: string;
  /** Opacidade do fundo (0 a 1). Padrão: 0.7. */
  opacity?: number;
}

export interface LoadingSolidConfig {
  /** Cor de fundo sólida. Padrão: cor de fundo do tema. */
  color?: string;
}

export interface LoadingProps {
  /** Tipo de animação. Padrão: "spinner". */
  type?: LoadingType;
  /** Tamanho do indicador. Padrão: "medium". */
  size?: LoadingSize;
  /** Cor de destaque. Padrão: "primary". */
  color?: LoadingColor;
  /** Texto opcional exibido ao lado do indicador. */
  label?: string;
  /**
   * Quando `true`, o indicador ocupa a tela inteira com fundo
   * semi-transparente (overlay).
   *
   * Também aceita um objeto para customizar a cor e a opacidade
   * do fundo: `{ color?: string; opacity?: number }`.
   * Padrão: `false`.
   *
   * Nota: quando `overlay` e `solid` são combinados, `solid` vence
   * (o fundo sólido substitui o semi-transparente).
   */
  overlay?: boolean | LoadingOverlayConfig;
  /**
   * Quando `true`, o indicador ocupa a tela inteira com fundo
   * sólido (opaco), escondendo completamente o conteúdo de fundo.
   *
   * Também aceita um objeto para customizar a cor do fundo:
   * `{ color?: string }`.
   * Padrão: `false`.
   */
  solid?: boolean | LoadingSolidConfig;
  /** Classe CSS adicional aplicada ao elemento raiz. */
  className?: string;
}

export const Loading: React.FC<LoadingProps> = ({
  type = "spinner",
  size = "medium",
  color = "primary",
  label,
  overlay = false,
  solid = false,
  className = "",
}) => {
  const isSolid = solid === true || typeof solid === "object";
  // Precedência definida: com `solid`, o modo overlay é ignorado.
  const isOverlay = !isSolid && (overlay === true || typeof overlay === "object");

  const rootClasses = [
    styles["uni-loading"],
    styles[`uni-loading-${size}`],
    styles[`uni-loading-${color}`],
    isOverlay ? styles["uni-loading-overlay"] : "",
    isSolid ? styles["uni-loading-solid"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Cores configuráveis para os modos overlay/solid (via CSS vars inline).
  const style = {} as React.CSSProperties & Record<string, string>;
  if (isOverlay && typeof overlay === "object") {
    if (overlay.color) style["--loading-overlay-color"] = overlay.color;
    if (overlay.opacity != null)
      style["--loading-overlay-opacity"] = String(overlay.opacity);
  }
  if (isSolid && typeof solid === "object") {
    if (solid.color) style["--loading-solid-color"] = solid.color;
  }

  // Renderiza a animação adequada ao tipo.
  const renderAnimation = () => {
    switch (type) {
      case "dots":
        return (
          <span className={styles["uni-loading-dots"]} aria-hidden="true">
            <span className={styles["uni-loading-dot"]} />
            <span className={styles["uni-loading-dot"]} />
            <span className={styles["uni-loading-dot"]} />
          </span>
        );
      case "bars":
        return (
          <span className={styles["uni-loading-bars"]} aria-hidden="true">
            <span className={styles["uni-loading-bar"]} />
            <span className={styles["uni-loading-bar"]} />
            <span className={styles["uni-loading-bar"]} />
          </span>
        );
      case "ring":
        return (
          <span className={styles["uni-loading-ring"]} aria-hidden="true">
            <span className={styles["uni-loading-ring-arc"]} />
          </span>
        );
      case "pulse":
        return (
          <span className={styles["uni-loading-pulse"]} aria-hidden="true" />
        );
      case "spinner":
      default:
        return (
          <span className={styles["uni-loading-spinner"]} aria-hidden="true" />
        );
    }
  };

  return (
    <div
      className={rootClasses}
      style={Object.keys(style).length ? style : undefined}
      role="progressbar"
      aria-label={label ?? "Carregando"}
    >
      {renderAnimation()}
      {label && <span className={styles["uni-loading-label"]}>{label}</span>}
    </div>
  );
};
