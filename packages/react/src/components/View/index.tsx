"use client";

import React from "react";
import styles from "./View.module.css";
import type { ViewPosition } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { PaddingValuesTypes } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

export type ViewDirection = "row" | "column";

export interface ViewProps {
  children: React.ReactNode;
  /**
   * Direção do eixo principal (padrão: `column`, igual ao React Native).
   * - `column`: filhos empilham de cima para baixo; `flex` divide a ALTURA.
   * - `row`: filhos ficam um do lado do outro; `flex` divide a LARGURA.
   */
  direction?: ViewDirection;
  /**
   * Proporção de espaço que este View ocupa no eixo principal do PAI
   * (modelo React Native: `flex: N` = `flex-grow: N; flex-shrink: 1; flex-basis: 0%`).
   * Ex.: `flex={1}` preenche o espaço disponível; `flex={0.2}` ocupa 0,2 partes;
   * `flex={0}` só encolhe (nunca cresce).
   * O pai precisa ter um tamanho definido (ex.: `flex={1}` ou
   * `dimension={{ height }}`) para o espaço existir — como no React Native.
   */
  flex?: number;
  /**
   * Capacidade de encolher quando falta espaço (padrão web: 1; no RN o
   * padrão também é 1 via `flex`). Use `flexShrink={0}` para nunca encolher.
   * Só tem efeito quando `flex` está definido.
   */
  flexShrink?: number;
  /**
   * Tamanho base no eixo principal antes de crescer/encolher (número = px).
   * Só tem efeito quando `flex` está definido. No port RN, ignore esta prop
   * (o RN define o basis internamente via `flex`).
   */
  flexBasis?: number;
  /** Espaço (px) entre os filhos. */
  gap?: number;
  /** Quando `true`, os filhos quebram para a próxima linha quando não couberem. */
  wrap?: boolean;
  /**
   * Cor de fundo (nome do tema). Útil em desenvolvimento para "ver" os
   * limites do container; em produção os Views normalmente ficam
   * transparentes (padrão) e esta prop fica sem uso.
   */
  color?: ColorNamesTypes;
  /**
   * Alinhamento dos filhos em termos absolutos:
   * - `vertical`: alinhamento no eixo vertical (top/center/bottom).
   * - `horizontal`: alinhamento no eixo horizontal (left/center/right).
   * O mapeamento para `justify-content`/`align-items` depende da `direction`.
   */
  position?: ViewPosition;
  /**
   * Respiro vertical (top/bottom) em px. Exceção proposital à escala da lib:
   * o View segue o modelo numérico do React Native (`paddingVertical`).
   */
  paddingVertical?: PaddingValuesTypes;
  /** Respiro horizontal (left/right) em px (mesma exceção do RN). */
  paddingHorizontal?: PaddingValuesTypes;
  /**
   * Dimensões do View (número = px, ou string como "100%"/"50vh"), incluindo
   * limites `minWidth/maxWidth/minHeight/maxHeight` (mesmos nomes do RN).
   * Divergência conhecida no port RN: `width` numérico é fluida no web
   * (`min(Npx, 100%)`) e seria fixa no RN; `min*`/`max*` são fiéis nos dois.
   */
  dimension?: DimensionProps;
  className?: string;
}

// Valor absoluto → palavra-chave CSS, por eixo (independe da direction).
// `Record<string, …>` em vez de chaves literais: `main`/`cross` têm a união
// dos 6 valores (TS não refina por `direction`), então restringir as chaves
// geraria erro de indexação em runtime-inalcançável.
type AlignKeyword = Record<string, string>;

const MAIN_ALIGN: AlignKeyword = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
};
const CROSS_ALIGN: AlignKeyword = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};

/**
 * View — componente de layout unificado, equivalente ao `<View>` do React Native.
 *
 * O `flex` segue o modelo do React Native: divide o espaço do eixo principal do pai
 * (largura em `row`, altura em `column`). Alinhamentos e paddings são aplicados
 * via variáveis CSS locais (`--view-justify/--view-align/--view-py/--view-px`),
 * sem depender de classes globais.
 *
 * @example
 * ```tsx
 * // Seções com respiro e espaçamento entre filhos
 * <View direction="column" gap={16} paddingHorizontal={24} paddingVertical={16}>
 *   <Button label="Salvar" />
 *   <Button label="Cancelar" />
 * </View>
 *
 * // Pai com tamanho definido (flex: 1 preenche a tela, como no RN)
 * <View direction="column" flex={1}>
 *   <View flex={1} gap={8} wrap>Filhos que quebram linha</View>
 * </View>
 * ```
 */
// Nota sobre React.memo: `children` é referência nova a cada render do pai,
// então o memo só protege quando o próprio subtree do View é estável (ex.:
// listas memoizadas). O ganho real fica nos useMemos abaixo, que evitam
// re-diff do objeto `style` quando as props primitivas não mudam.
export const View = React.memo(function View({
  children,
  direction = "column",
  flex,
  flexShrink,
  flexBasis,
  gap,
  color,
  position,
  paddingVertical,
  paddingHorizontal,
  wrap,
  dimension,
  className,
}: ViewProps) {
  // Em `column`, o eixo principal é vertical (justify) e o transversal é
  // horizontal (align); em `row`, o contrário.
  const main = direction === "column" ? position?.vertical : position?.horizontal;
  const cross = direction === "column" ? position?.horizontal : position?.vertical;

  const classes = React.useMemo(
    () =>
      [
        styles.container,
        direction === "row" ? styles.row : styles.column,
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [direction, className],
  );

  // Deps em primitivos (não o objeto `dimension`): callers criam
  // `dimension={{...}}` inline a cada render e o memo do style precisaria
  // sobreviver a isso.
  const { width, height, minWidth, maxWidth, minHeight, maxHeight } =
    dimension ?? {};
  const inlineStyle = React.useMemo(
    () =>
      ({
        ...resolveDimensionStyle({
          width,
          height,
          minWidth,
          maxWidth,
          minHeight,
          maxHeight,
        }),
        // !== undefined preserva gap={0}/flex={0} (valores válidos e falsy).
        ...(gap !== undefined ? { gap: `${gap}px` } : {}),
        // wrap false não injeta nada — `nowrap` já é o default do CSS.
        ...(wrap ? { flexWrap: "wrap" } : {}),
        ...(flex !== undefined ? { flex } : {}),
        ...(flexShrink !== undefined
          ? { flexShrink: flex !== undefined ? flexShrink : 1 }
          : {}),
        ...(flexBasis !== undefined
          ? { flexBasis: `${flexBasis}px` }
          : {}),
        // Variáveis SEMPRE definidas neste nó: variáveis CSS são herdadas,
        // então omitir uma (ex.: View sem paddingVertical dentro de um pai
        // com --view-px: 24) faria o valor "vazar" e ser aplicado como
        // padding/style próprio deste container e de todos os descendentes.
        "--view-bg":
          color !== undefined ? `var(--md-sys-color-${color})` : "transparent",
        "--view-py":
          paddingVertical !== undefined ? `${paddingVertical}px` : "0",
        "--view-px":
          paddingHorizontal !== undefined ? `${paddingHorizontal}px` : "0",
        "--view-justify": main !== undefined ? MAIN_ALIGN[main] : "flex-start",
        "--view-align": cross !== undefined ? CROSS_ALIGN[cross] : "stretch",
      }) as React.CSSProperties,
    [width, height, minWidth, maxWidth, minHeight, maxHeight, gap, flex, flexShrink, flexBasis, wrap, color, paddingVertical, paddingHorizontal, main, cross],
  );

  return (
    <div className={classes} style={inlineStyle}>
      {children}
    </div>
  );
});

