"use client";

import React, { useState, useCallback, useEffect, useRef, useId, useMemo } from "react";
import styles from "./Accordion.module.css";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";
import type { PaddingSizeNamesTypes } from "uni-ui-core";
import { getShapeClass, getTypographyClass } from "../../utils/sizeClasses";
import { resolveM3ColorPair } from "../../utils/color";
import type { ColorNamesTypes } from "uni-ui-core";
import { ChevronDownIcon } from "../icons";

/** Um item do accordion. */
export interface AccordionItem {
  /** Identificador único do item (usado em `expanded`/`onExpand`). */
  id: string;
  /** Título exibido no cabeçalho do item. */
  title: React.ReactNode;
  /** Conteúdo exibido quando o item está expandido. */
  content: React.ReactNode;
  /** Ícone opcional exibido à esquerda do título. */
  icon?: React.ReactNode;
  /** Desabilita o item (não expande). */
  disabled?: boolean;
}

/** Variantes visuais do Accordion. */
export type AccordionVariant = "list" | "card";

export interface AccordionProps {
  /** Variante visual do accordion. Padrão: `"list"`. */
  variant?: AccordionVariant;
  /** Dimensões customizadas do container. */
  dimension?: DimensionProps;
  /** Rótulo acessível do grupo. Padrão: "Accordion". */
  label?: string;
  /** Cor do cabeçalho dos itens (padrão `"primary"`). */
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  /** Lista de itens do accordion. */
  items: AccordionItem[];
  /**
   * Ids dos itens expandidos (controlado).
   * Se omitido, o componente gerencia o próprio estado (não controlado).
   */
  expanded?: string[];
  /** Chamado com a nova lista de ids expandidos. */
  onExpand?: (ids: string[]) => void;
  /** Permite manter vários itens abertos (padrão: um de cada vez). */
  allowMultiple?: boolean;
  /** @deprecated Use `allowMultiple`. Mantido por compatibilidade. */
  multiple?: boolean;
  /** Exibe divisores entre os itens. Padrão: `true`. */
  dividers?: boolean;
  /** Classe CSS adicional. */
  className?: string;
}

/** Ícone +/− do cabeçalho (a barra vertical gira e esmaece quando aberto). */
const ToggleIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => (
  <span
    className={`${styles.toggle} ${expanded ? styles.toggleOpen : ""}`}
    aria-hidden="true"
  >
    <span className={styles.toggleBar} />
    <span className={styles.toggleBar} />
  </span>
);

/** Duração total da transição de colapso (deve casar com o CSS). */
const COLLAPSE_MS = 250;

interface AccordionItemRowProps {
  item: AccordionItem;
  isOpen: boolean;
  variant: AccordionVariant;
  /** Ids de ARIA (header/panel), já únicos por instância do accordion. */
  ids: { header: string; panel: string };
  /** Exibe divisor superior entre itens. */
  showDivider: boolean;
  /** Callback estável de toggle (o item cuida da compensação de scroll). */
  onToggle: (id: string) => void;
}

/**
 * Linha do accordion (cabeçalho + painel). Memoizada: só re-renderiza
 * quando as props do item mudam de fato.
 */
const AccordionItemRow: React.FC<AccordionItemRowProps> = React.memo(
  ({ item, isOpen, variant, ids, showDivider, onToggle }) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const scrollTimerRef = useRef<number | undefined>(undefined);

    // Cancela a compensação de scroll pendente ao desmontar
    useEffect(() => () => window.clearTimeout(scrollTimerRef.current), []);

    const handleClick = useCallback(
      () => {
        // Compensação de scroll ao FECHAR: quando parte do conteúdo
        // colapsado está acima da posição atual do scroll, o navegador
        // "puxa" a página para cima (o scroll salta). Calculamos essa
        // parte e desfazemos o deslocamento após a transição de colapso,
        // mantendo a leitura estável.
        if (isOpen && panelRef.current) {
          const rect = panelRef.current.getBoundingClientRect();
          const above = Math.min(rect.height, Math.max(0, -rect.top));
          if (above > 0) {
            window.clearTimeout(scrollTimerRef.current);
            scrollTimerRef.current = window.setTimeout(
              () => window.scrollBy(0, -above),
              COLLAPSE_MS + 50,
            );
          }
        }
        onToggle(item.id);
      },
      [isOpen, item.id, onToggle],
    );

    return (
      <div
        className={`${styles.item} ${showDivider ? styles.itemDivider : ""}`}
      >
        <button
          type="button"
          id={ids.header}
          className={`${styles.header} ${item.disabled ? styles.headerDisabled : ""}`}
          aria-expanded={isOpen}
          aria-controls={ids.panel}
          disabled={item.disabled}
          onClick={handleClick}
        >
          {item.icon ? <span className={styles.icon}>{item.icon}</span> : null}
          <span className={styles.title}>{item.title}</span>
          {variant === "card" ? (
            <ChevronDownIcon
              size={20}
              className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
            />
          ) : (
            <ToggleIcon expanded={isOpen} />
          )}
        </button>

        <div
          ref={panelRef}
          id={ids.panel}
          role="region"
          aria-labelledby={ids.header}
          // `inert` tira o conteúdo colapsado do fluxo de foco/tab e
          // da árvore de acessibilidade durante o fechamento.
          inert={!isOpen}
          className={`${styles.panel} ${isOpen ? styles.panelOpen : ""}`}
        >
          <div className={styles.panelInner}>
            <div className={styles.content}>{item.content}</div>
          </div>
        </div>
      </div>
    );
  },
);
AccordionItemRow.displayName = "AccordionItemRow";

export const Accordion: React.FC<AccordionProps> = React.memo(function Accordion(
  {
    items,
    expanded,
    onExpand,
    dimension,
    variant = "list",
    color = "primary",
    label = "Accordion",
    allowMultiple,
    multiple,
    dividers = true,
    className,
    padding = "extra_small",
  },
) {
  // Ids únicos por instância: evita colisão de id de ARIA quando há
  // vários Accordions na página.
  const uid = useId().replace(/:/g, "");
  const multipleEnabled = allowMultiple ?? multiple ?? false;

  // Aviso de API malformada: accordion controlado sem forma de mudar
  // o estado trava visualmente.
  useEffect(() => {
    if (import.meta.env.DEV && expanded !== undefined && !onExpand) {
      console.warn(
        "Accordion: `expanded` foi informado sem `onExpand`; o componente está controlado e não mudará de estado.",
      );
    }
  }, [expanded, onExpand]);

  // Cor da variante (padrão Button): qualquer token de ColorNamesTypes vira
  // variável CSS --acc-bg/--acc-fg, consumida pelos cabeçalhos das variantes.
  const styleVars = useMemo(
    () =>
      ({
        ...resolveDimensionStyle(dimension ?? {}),
        ...(() => {
          const pair = resolveM3ColorPair(color);
          return pair
            ? {
                "--acc-bg": pair.bg,
                "--acc-fg": pair.fg,
                "--acc-hover": pair.fg,
              }
            : {};
        })(),
      }) as React.CSSProperties,
    [color, dimension?.height, dimension?.width],
  );

  const classes = useMemo(
    () =>
      [
        styles.container,
        `padding-${padding}`,
        variant === "card" && styles.card,
        variant === "list" && styles.list,
        className,
        getTypographyClass(padding),
        getShapeClass(padding),
      ]
        .filter(Boolean)
        .join(" "),
    [variant, padding, className],
  );

  // Estado interno (modo não controlado).
  const [internalExpanded, setInternalExpanded] = useState<string[]>([]);

  const isControlled = expanded !== undefined;
  const expandedIds = isControlled ? expanded : internalExpanded;

  // Ref espelhando o estado atual para o callback de toggle ser estável
  // (mesmo padrão do Button com `isBusyRef`): as rows memoizadas só
  // dependem de `onToggle`.
  const stateRef = useRef({ expandedIds, isControlled, multipleEnabled, onExpand });
  useEffect(() => {
    stateRef.current = { expandedIds, isControlled, multipleEnabled, onExpand };
  }, [expandedIds, isControlled, multipleEnabled, onExpand]);

  const handleToggle = useCallback((id: string) => {
    const {
      expandedIds: current,
      isControlled: controlled,
      multipleEnabled: multi,
      onExpand: notify,
    } = stateRef.current;

    const isOpen = current.includes(id);
    const next = multi
      ? isOpen
        ? current.filter((x) => x !== id)
        : [...current, id]
      : isOpen
        ? []
        : [id];

    if (!controlled) setInternalExpanded(next);
    notify?.(next);
  }, []);

  return (
    <div className={classes} style={styleVars} role="group" aria-label={label}>
      {items.map((item, index) => (
        <AccordionItemRow
          key={item.id}
          item={item}
          isOpen={expandedIds.includes(item.id)}
          variant={variant}
          ids={{
            header: `uni-accordion-header-${uid}-${item.id}`,
            panel: `uni-accordion-panel-${uid}-${item.id}`,
          }}
          showDivider={dividers && index > 0}
          onToggle={handleToggle}
        />
      ))}
    </div>
  );
});

