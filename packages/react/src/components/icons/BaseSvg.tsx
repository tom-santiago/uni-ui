"use client";

import type { ReactNode } from "react";

/**
 * Propriedades base compartilhadas por todos os ícones da lib.
 *
 * Mesma semântica de valores entre web e React Native (`number` = px),
 * seguindo o padrão de `DimensionProps` do View.
 */
export interface IconProps {
  /** Tamanho do ícone (largura e altura). Número = px ou string CSS. Padrão: 24. */
  size?: number | string;
  /** Cor do ícone (traço outline ou preenchimento solid). Padrão: "currentColor". */
  color?: string;
  /** Classe CSS adicional. */
  className?: string;
  /**
   * Rótulo acessível: quando informado, o ícone vira informativo
   * (`role="img"` + `<title>`); sem ele é decorativo (`aria-hidden`).
   */
  title?: string;
}

/** Props dos ícones outline (traço/stroke) — a maioria da lib. */
export interface StrokeIconProps extends IconProps {
  /** Espessura do traço. Padrão: 2. */
  strokeWidth?: number;
}

/** Variantes visuais de um ícone que tem par filled/outline no M3. */
export type IconVisualVariant = "solid" | "outline";

/**
 * Props dos ícones "bivalentes": aceitam `variant` para escolher entre o
 * glifo preenchido ("solid", padrão M3) e o contorno ("outline").
 * Ex.: `<FavoriteIcon variant="outline" />` substitui o antigo
 * `FavoriteBorderIcon`.
 */
export interface VariantIconProps extends IconProps {
  /** "solid" (preenchido, padrão) ou "outline" (só contorno). */
  variant?: IconVisualVariant;
}

interface BaseSvgProps extends IconProps {
  /**
   * "outline" = desenho a traço (stroke); "solid" = preenchimento (fill).
   * Padrão: "outline".
   */
  variant?: "outline" | "solid";
  strokeWidth?: number;
  children: ReactNode;
}

/**
 * Base SVG de todos os ícones — wrapper web.
 *
 * React Native: o elemento `<svg>` não existe na RN e não há como renderizar
 * SVG sem alguma camada nativa. Para portar a lib sem depender disso, este é o
 * ÚNICO ponto de troca: em um ambiente RN, re-implemente `BaseSvg` (ex.: com
 * paths convertidos) — os 21 ícones continuam exatamente iguais.
 */
export function BaseSvg({
  size = 24,
  color = "currentColor",
  className,
  title,
  variant = "outline",
  strokeWidth = 2,
  children,
}: BaseSvgProps) {
  const solid = variant === "solid";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className || undefined}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      {...(solid
        ? { fill: color }
        : {
            fill: "none",
            stroke: color,
            strokeWidth,
            strokeLinecap: "round" as const,
            strokeLinejoin: "round" as const,
          })}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}