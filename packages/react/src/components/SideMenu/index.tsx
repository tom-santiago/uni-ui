"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import styles from "./SideMenu.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps, BorderColorNamesTypes } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";
import { ChevronRightIcon } from "../icons";

/** Nomes de cor de borda da lib → tokens do tema (--md-sys-color-*). */
const BORDER_COLOR_VARS: Record<BorderColorNamesTypes, string> = {
  primary: "var(--md-sys-color-primary)",
  secondary: "var(--md-sys-color-secondary)",
  error: "var(--md-sys-color-error)",
  notFocus: "var(--md-sys-color-outline)",
};

/**
 * SideMenu — menu lateral (sidebar) do uni-ui-react.
 *
 * Características:
 * - Itens podem ter: apenas ícone, apenas texto, ou ícone + texto.
 * - Colapsável: em modo colapsado mostra apenas os ícones (tooltip via title).
 * - Responsivo: em telas pequenas colapsa automaticamente (quando `responsive`).
 * - Controlável manualmente via prop `collapsed`.
 * - Posição: lado esquerdo (padrão) ou direito.
 * - Submenus: itens com `children` abrem uma lista aninhada.
 *   - `submenuMode="accordion"` (padrão): expande abaixo do item.
 *   - `submenuMode="flyout"`: abre como popover lateral (para a direita
 *     se o menu estiver à esquerda, para a esquerda se estiver à direita).
 *   - Quando o menu está colapsado (manual ou responsivo), o submenu
 *     SEMPRE abre como flyout, independentemente do `submenuMode`.
 * - Badge opcional (contagem) e estado desabilitado.
 *
 * Estilização (mesma estrutura do Button):
 * - Props: appearance, text, border, shadow, dimension.
 * - Usa tokens diretos do tema (--md-sys-color-*) e classes CSS Modules.
 *
 * Acessibilidade:
 * - <nav> com aria-label
 * - aria-current="true" no item ativo
 * - aria-expanded nos itens com submenu
 * - Navegação por teclado (botões nativos)
 */

export interface SideMenuItem {
  /** Identificador único do item (usado em `value`/`onChange`). */
  id: string;
  /** Rótulo do item. Opcional — se omitido, o item exibe apenas o ícone. */
  label?: string;
  /** Ícone. Opcional — se omitido, o item exibe apenas o texto. */
  icon?: React.ReactNode;
  /** Badge opcional (ex.: contagem de notificações). */
  badge?: string | number;
  /** Desabilita o item. */
  disabled?: boolean;
  /**
   * Sub-opções. Se presente, o item vira um "menu expansível" (accordion).
   * Os filhos são exibidos aninhados quando o item é expandido.
   */
  children?: SideMenuItem[];
}

export interface SideMenuAppearance {
  /** Cor de destaque do item ativo. Padrão: "primary". */
  background?: ColorNamesTypes;
  /** Tamanho do componente. Padrão: "medium". */
  size?: SizesNamesTypes;
  /**
   * Força o estado colapsado (apenas ícones).
   * - `true`: sempre colapsado.
   * - `false`: sempre expandido.
   * - `undefined`: segue o comportamento responsivo (se `responsive`).
   */
  collapsed?: boolean;
}

/**
 * Como os submenus (itens com `children`) se expandem.
 * - "accordion" (padrão): lista aninhada abaixo do item.
 * - "flyout": popover lateral — abre para a direita se o menu estiver à
 *   esquerda, e para a esquerda se o menu estiver à direita.
 */
export type SideMenuSubmenuMode = "accordion" | "flyout";

export interface SideMenuProps {
  /** Lista de itens do menu. */
  items: SideMenuItem[];
  /** Id do item ativo (controlado). */
  value?: string;
  /** Chamado com o id do item selecionado. */
  onChange?: (id: string) => void;
  /** Lado do menu. Padrão: "left". */
  side?: "left" | "right";
  /**
   * Como os submenus se expandem. Padrão: "accordion".
   * - "accordion": lista aninhada abaixo do item.
   * - "flyout": popover lateral (direita se `side="left"`, esquerda se `side="right"`).
   */
  submenuMode?: SideMenuSubmenuMode;
  /**
   * Quando `true` (padrão), o menu colapsa automaticamente em telas
   * pequenas — mobile e tablet na vertical (largura ≤ 1024px) —
   * exibindo apenas os ícones.
   * A prop `appearance.collapsed` tem prioridade sobre o modo responsivo.
   */
  responsive?: boolean;
  /** Aparência do componente (cor, tamanho e estado colapsado). */
  appearance?: SideMenuAppearance;
  /** Estilo do texto dos itens. */
  text?: TextAppearanceProps;
  /** Estilo da borda do container. */
  border?: BorderAppearanceProps;
  /** Sombra do container. */
  shadow?: ShadowProps | string;
  /** Dimensões customizadas do container. */
  dimension?: DimensionProps;
  /** Conteúdo extra no topo (ex.: logo, avatar, título). */
  header?: React.ReactNode;
  /** Conteúdo extra no rodapé (ex.: perfil, logout). */
  footer?: React.ReactNode;
  /** Rótulo acessível do menu. Padrão: "Menu lateral". */
  ariaLabel?: string;
  /** Classe CSS extra aplicada ao container. */
  className?: string;
}

/** Seta (chevron) usada para indicar itens com submenu. */
const Chevron: React.FC<{ expanded: boolean }> = ({ expanded }) => (
  <ChevronRightIcon
    size={16}
    className={`${styles.chevron} ${expanded ? styles.chevronExpanded : ""}`}
  />
);

export const SideMenu: React.FC<SideMenuProps> = ({
  items,
  value,
  onChange,
  side = "left",
  submenuMode = "accordion",
  responsive = true,
  appearance,
  text,
  border,
  shadow,
  dimension,
  header,
  footer,
  ariaLabel = "Menu lateral",
  className,
}) => {
  const collapsed = appearance?.collapsed; // undefined = responsivo

  const textResolved: TextAppearanceProps = {
    color: text?.color,
    weight: text?.weight,
    size: text?.size,
  };

  const dimensionResolved: DimensionProps = {
    height: dimension?.height,
    width: dimension?.width,
  };

  const shadowValue = resolveShadow(shadow);

  const styleVars: React.CSSProperties = {
    "--shadow": shadowValue,
    ...(textResolved.size != null
      ? { fontSize: `${textResolved.size}px` }
      : {}),
    ...(textResolved.weight != null ? { fontWeight: textResolved.weight } : {}),
    // Borda inline APENAS com a prop `border`: sem ela, o container fica
    // limpo (no drawer do Header, uma lista flat; em sidebar standalone,
    // só o divisor direito sutil do CSS). Os defaults anteriores ("solid"/
    // 1px) criavam borda nos 4 lados, sobrescrevendo o CSS.
    ...(border?.width != null ? { borderWidth: `${border.width}px` } : {}),
    ...(border?.style != null ? { borderStyle: border.style } : {}),
    // Cor resolvida para o token do tema ("primary"/"secondary"/"error"
    // são nomes da lib, não valores CSS válidos).
    ...(border?.color != null
      ? { borderColor: BORDER_COLOR_VARS[border.color] }
      : {}),
    ...resolveDimensionStyle(dimensionResolved),
  } as React.CSSProperties;

  // Detecta o estado responsivo (≤1024px) para saber se o menu está
  // colapsado de fato — assim o submenu pode abrir como flyout.
  const [isNarrow, setIsNarrow] = useState(false);
  useEffect(() => {
    if (!responsive) return;
    const mq = window.matchMedia("(max-width: 1024px)");
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [responsive]);

  // Estado real de colapso: forçado via prop OU responsivo em telas pequenas.
  const isCollapsed =
    collapsed === true || (responsive && collapsed === undefined && isNarrow);

  // Quando colapsado, o submenu SEMPRE abre como flyout (popover lateral),
  // pois o accordion aninhado não tem espaço para ser exibido.
  const isFlyout = submenuMode === "flyout" || isCollapsed;

  // Estado interno dos submenus abertos (accordion).
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Referencial do container para detectar cliques fora (fechar flyout).
  const containerRef = useRef<HTMLElement>(null);

  // Ao alternar o estado de colapso, fecha qualquer submenu aberto
  // (evita um flyout "vazar" como accordion ao expandir o menu).
  useEffect(() => {
    setExpandedIds(new Set());
  }, [isCollapsed]);

  // Em modo flyout, fecha o submenu ao clicar fora do menu.
  useEffect(() => {
    if (!isFlyout) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setExpandedIds(new Set());
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isFlyout]);

  const toggleExpanded = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const containerClasses = [
    styles.container,
    side === "right" ? styles.right : "",
    isFlyout ? styles.flyout : "",
    collapsed === true ? styles.collapsed : "",
    collapsed === false ? styles.expanded : "",
    responsive && collapsed === undefined ? styles.responsive : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const renderItem = (item: SideMenuItem, depth: number) => {
    const hasChildren = !!item.children?.length;
    // Item ativo: id próprio OU (tem children e algum filho é o valor ativo)
    const isActive =
      value === item.id ||
      (hasChildren && item.children!.some((child) => child.id === value));
    const isExpanded = expandedIds.has(item.id);

    // Item com submenu: expandir em vez de selecionar.
    const handleClick = () => {
      if (item.disabled) return;
      if (hasChildren) {
        toggleExpanded(item.id);
      } else {
        onChange?.(item.id);
        // Em modo flyout, fechar o flyout ao selecionar um item
        if (isFlyout) {
          setExpandedIds(new Set());
        }
      }
    };

    return (
      <li key={item.id} className={styles.li}>
        <button
          type="button"
          className={[
            styles.item,
            isActive ? styles.itemActive : "",
            item.disabled ? styles.itemDisabled : "",
            hasChildren ? styles.itemHasChildren : "",
            depth > 0 ? styles.itemChild : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={handleClick}
          disabled={item.disabled}
          aria-current={isActive ? "true" : undefined}
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-label={item.label}
          title={isCollapsed ? item.label : undefined}
        >
          {/* Ícone */}
          {item.icon && <span className={styles.icon}>{item.icon}</span>}

          {/* Rótulo */}
          {item.label && <span className={styles.label}>{item.label}</span>}

          {/* Badge */}
          {item.badge !== undefined && (
            <span
              className={`${styles.badge} ${isActive ? styles.badgeActive : ""}`}
            >
              {item.badge}
            </span>
          )}

          {/* Chevron (apenas itens com submenu) */}
          {hasChildren && <Chevron expanded={isExpanded} />}
        </button>

        {/* Submenu (accordion ou flyout) */}
        {hasChildren && (
          <ul
            className={[
              styles.submenu,
              isFlyout ? styles.submenuFlyout : "",
              isExpanded ? styles.submenuOpen : "",
            ]
              .filter(Boolean)
              .join(" ")}
            role="list"
          >
            {item.children!.map((child) => renderItem(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <nav
      ref={containerRef}
      className={containerClasses}
      style={styleVars}
      aria-label={ariaLabel}
    >
      {/* Cabeçalho */}
      {header && <div className={styles.header}>{header}</div>}

      {/* Lista de itens */}
      <ul className={styles.list} role="list">
        {items.map((item) => renderItem(item, 0))}
      </ul>

      {/* Rodapé */}
      {footer && <div className={styles.footer}>{footer}</div>}
    </nav>
  );
};
