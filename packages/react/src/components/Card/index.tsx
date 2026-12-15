"use client";

import React, { useMemo, useCallback } from "react";
import { useId } from "react";
import styles from "./Card.module.css";
import type { DimensionProps } from "uni-ui-core";
import { getTypographyClass, getShapeClass } from "../../utils/sizeClasses";
import { resolveDimensionStyle } from "../../utils/dimension";
import { resolveM3ColorPair } from "../../utils/color";
import type { PaddingSizeNamesTypes } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/**
 * Variantes de card. O M3 define apenas Elevated, Filled, Tonal e
 * Outlined — a variante "text" não existe na especificação.
 */
export type CardVariantNamesTypes = "elevated" | "filled" | "tonal" | "outlined";

/** Par de variáveis CSS do par de cor, ou objeto vazio se não aplicável. */
function resolveCardColorVars(
  variant: CardVariantNamesTypes,
  color?: ColorNamesTypes,
): React.CSSProperties {
  if (variant !== "filled" && variant !== "tonal") return {};
  const pair = resolveM3ColorPair(color, variant === "tonal");
  return pair
    ? ({
        "--card-bg": pair.bg,
        "--card-fg": pair.fg,
        "--card-hover": pair.fg,
      } as React.CSSProperties)
    : {};
}

export interface CardProps {
  /** Variante visual. Padrão: `"filled"`. */
  variant?: CardVariantNamesTypes;
  /** Dimensões customizadas do container. */
  dimension?: DimensionProps;
  /** Desabilita o card (remove a interação, mantém estado anunciado). */
  disabled?: boolean;
  /** Título exibido no topo do card como heading. */
  title?: React.ReactNode;
  /** Nível do heading do título. Padrão: `"h3"`. */
  titleAs?: HeadingTag;
  /** Cor do card nas variantes `filled`/`tonal` (padrão `"primary"`). */
  color?: ColorNamesTypes;
  /** Escala de espaçamento/raio/tipografia. Padrão: `"extra_small"`. */
  padding?: PaddingSizeNamesTypes;
  /** Ícone exibido à esquerda do conteúdo (decorativo: `aria-hidden`). */
  leftIcon?: React.ReactNode;
  /** Ícone exibido à direita do conteúdo (decorativo: `aria-hidden`). */
  rightIcon?: React.ReactNode;
  /** Conteúdo do card. */
  children?: React.ReactNode;
  /** Chamado ao clicar no card (só com card interativo e não desabilitado). */
  onClick?: (event?: React.MouseEvent<HTMLDivElement>) => void;
  className?: string;
}

export const Card: React.FC<CardProps> = React.memo(function Card({
  children,
  title,
  disabled = false,
  onClick,
  className = "",
  dimension,
  variant = "filled",
  color = "primary",
  padding = "extra_small",
  leftIcon,
  rightIcon,
  titleAs = "h3",
}) {
  const autoId = useId().replace(/:/g, "");
  const titleId = title ? `uni-card-title-${autoId}` : undefined;

  const typographyClass = getTypographyClass(padding);
  const shapeClass = getShapeClass(padding);

  const styleVars = useMemo<React.CSSProperties>(
    () => ({
      ...resolveDimensionStyle(dimension ?? {}),
      ...resolveCardColorVars(variant, color),
    }),
    [color, variant, dimension?.height, dimension?.width],
  );

  // Nota de memo: como `children` é um elemento JSX novo a cada render do
  // pai, o bail-out do memo só ocorre quando o próprio pai memoiza o children
  // ou re-renderiza com props primitivas idênticas.
  const hasClick = Boolean(onClick);
  const interactive = hasClick && !disabled;

  const classes = useMemo(
    () =>
      [
        styles.container,
        interactive && styles.interactive,
        variant === "outlined" && styles.outlined,
        variant === "tonal" && styles.tonal,
        variant === "elevated" && styles.elevated,
        disabled && styles.disabled,
        // Classe global do padding.css — define --padding-y/--padding-x
        // consumidos pelo container (mesmo padrão do Button).
        `padding-${padding}`,
        typographyClass,
        shapeClass,
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [padding, interactive, variant, disabled, typographyClass, shapeClass, className],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onClick?.();
      }
    },
    [onClick],
  );

  // O wrapper flex só existe quando há ícones: cards sem ícone entregam o
  // children direto ao container, preservando fluxos de bloco (parágrafos,
  // listas) sem forçar linha única.
  const body =
    leftIcon || rightIcon ? (
      <div className={styles.content}>
        {leftIcon ? (
          <span className={styles.icon} aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        {children}
        {rightIcon ? (
          <span className={styles.icon} aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </div>
    ) : (
      children
    );

  const TitleTag: React.ElementType = titleAs;

  // Semântica do card com click: role="button" torna o conteúdo interno
  // presentacional (o heading some da árvore de acessibilidade) — o tradeoff
  // é coberto pelo aria-labelledby apontando para o título, que garante o
  // nome acessível do botão.
  return (
    <div
      className={classes}
      style={styleVars}
      role={hasClick ? "button" : undefined}
      tabIndex={hasClick ? (disabled ? -1 : 0) : undefined}
      aria-disabled={disabled || undefined}
      aria-labelledby={hasClick ? titleId : undefined}
      onClick={interactive ? onClick : undefined}
      onKeyDown={interactive ? handleKeyDown : undefined}
    >
      {title ? (
        <TitleTag id={titleId} className={styles.cardTitle}>
          {title}
        </TitleTag>
      ) : null}
      {body}
    </div>
  );
});
