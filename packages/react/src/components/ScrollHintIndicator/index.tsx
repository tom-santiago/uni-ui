"use client";

import React, { useEffect, useState } from "react";
import styles from "./ScrollHintIndicator.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { ArrowDownIcon } from "../icons";

/**
 * ScrollHint — indicador de rolagem (seta para baixo).
 *
 * Mostra uma seta animada (bounce) indicando que há mais conteúdo
 * abaixo. Assim que o usuário rola a tela além de um limite
 * (`scrollThreshold`), o indicador some com uma transição suave.
 *
 * @example
 * <ScrollHintIndicator />
 *
 * @example
 * <ScrollHintIndicator
 *   appearance={{ size: "medium", background: "surface" }}
 *   text={{ color: "primary" }}
 *   border={{ color: "primary", style: "solid", width: 2 }}
 *   position="bottom-center"
 *   scrollThreshold={120}
 *   duration={400}
 * />
 */

export type ScrollHintPosition =
  "bottom-center" | "bottom-left" | "bottom-right" | "center";

export interface ScrollHintAppearance {
  size?: SizesNamesTypes;
  background?: ColorNamesTypes;
}

export interface ScrollHintProps {
  /** Aparência (tamanho nominal e cor de fundo). */
  appearance?: ScrollHintAppearance;
  /** Aparência do texto (cor da seta). */
  text?: TextAppearanceProps;
  /** Aparência da borda do círculo. */
  border?: BorderAppearanceProps;
  /** Sombra do círculo. */
  shadow?: ShadowProps | string;
  /** Dimensões do círculo (diâmetro). Aceita número (px) ou string. */
  dimension?: DimensionProps;
  /**
   * Posição na tela. Padrão: "bottom-center".
   * - "bottom-center": centralizado na parte inferior.
   * - "bottom-left": canto inferior esquerdo.
   * - "bottom-right": canto inferior direito.
   * - "center": centro da tela.
   */
  position?: ScrollHintPosition;
  /**
   * Quantos pixels de rolagem (scroll) até o indicador sumir.
   * Padrão: 80.
   */
  scrollThreshold?: number;
  /**
   * Duração da transição de sumiço, em ms. Padrão: 400.
   */
  duration?: number;
  /**
   * Duração de um ciclo da animação de "bounce" da seta, em ms.
   * Padrão: 1500.
   */
  bounceDuration?: number;
  /**
   * Quando `true`, a seta faz a animação de "bounce" (sobe e desce).
   * Padrão: `true`.
   */
  bounce?: boolean;
  /**
   * Elemento que dispara a rolagem. Se informado, o scroll é
   * medido nesse elemento (ex.: um container com `overflow: auto`).
   * Se omitido, usa a rolagem da janela (`window`).
   */
  scrollRef?: React.RefObject<HTMLElement | null>;
  /**
   * Quando `true`, o indicador não some ao rolar (fica fixo).
   * Útil para demonstrações. Padrão: `false`.
   */
  persistent?: boolean;
  /** Classe CSS adicional aplicada ao elemento raiz. */
  className?: string;
}

export const ScrollHintIndicator: React.FC<ScrollHintProps> = ({
  text,
  border,
  shadow,
  dimension,
  position = "bottom-center",
  scrollThreshold = 80,
  duration = 400,
  bounceDuration = 1500,
  bounce = true,
  scrollRef,
  persistent = false,
  className = "",
}) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (persistent) return;

    const target: HTMLElement | Window = scrollRef?.current ?? window;
    const onScroll = () => {
      const top =
        target === window ? window.scrollY : (target as HTMLElement).scrollTop;
      setHidden(top > scrollThreshold);
    };

    // Estado inicial (ex.: página já aberta rolando).
    onScroll();

    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, [persistent, scrollRef, scrollThreshold]);

  const textResolved: TextAppearanceProps = {
    color: text?.color,
    weight: text?.weight,
    size: text?.size,
  };

  const borderResolved: BorderAppearanceProps = {
    color: border?.color,
    style: border?.style,
    width: border?.width,
  };

  const dimensionResolved: DimensionProps = {
    height: dimension?.height,
    width: dimension?.width,
  };

  const classes = [
    styles["scroll-hint"],
    styles[`scroll-hint-${position}`],
    bounce && styles["scroll-hint-bounce"],
    hidden && styles["scroll-hint-hidden"],

    className,
  ]
    .filter(Boolean)
    .join(" ");

  const shadowValue = resolveShadow(shadow);

  const styleVars: React.CSSProperties = {
    "--shadow": shadowValue,
    "--scroll-hint-duration": `${duration}ms`,
    "--scroll-hint-bounce-duration": `${bounceDuration}ms`,
    // Diâmetro do círculo (dimension define o tamanho, em px ou string).
    ...(dimensionResolved.width != null
      ? { "--scroll-hint-size": dimensionResolved.width }
      : {}),
    ...(dimensionResolved.height != null
      ? { "--scroll-hint-size": dimensionResolved.height }
      : {}),
    ...(textResolved.size != null
      ? { fontSize: `${textResolved.size}px` }
      : {}),
    ...(textResolved.weight != null ? { fontWeight: textResolved.weight } : {}),
    // Herdadas pelo .scroll-hint-circle.
    ...(borderResolved.width != null
      ? { "--hint-border-width": `${borderResolved.width}px` }
      : {}),
    ...(borderResolved.style != null
      ? { "--hint-border-style": borderResolved.style }
      : {}),
  } as React.CSSProperties;

  return (
    <div
      className={classes}
      style={styleVars}
      role="presentation"
      aria-hidden={hidden || undefined}
    >
      <span className={styles["scroll-hint-circle"]}>
        <ArrowDownIcon className={styles["scroll-hint-arrow"]} />
      </span>
    </div>
  );
};
