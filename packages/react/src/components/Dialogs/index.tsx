"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lockScroll, releaseScrollLock } from "../../utils/scrollLock";
import { trapTabInside } from "../../utils/focusTrap";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import styles from "./Dialogs.module.css";
import { Button } from "../Button";
import type { ButtonProps } from "../Button";
import { CloseIcon } from "../icons";

/**
 * Variantes do diálogo, seguindo o Material Design 3:
 * - `basic`: caixa centralizada com raio de 28dp, largura entre 280dp e 560dp.
 * - `fullscreen`: ocupa toda a tela, com cabeçalho e barra de ações fixos.
 */
export type DialogsVariant = "basic" | "fullscreen";

/**
 * Tamanhos do diálogo (aplicam-se à largura da variante `basic`):
 * - `small`: largura mínima (280px).
 * - `medium`: largura intermediária (400px).
 * - `large`: largura máxima (560px).
 */
export type DialogsSize = "small" | "medium" | "large";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/**
 * Configuração de cada botão de ação do diálogo.
 * Extende `ButtonProps` — todas as props do Button são repassadas ao
 * botão (`variant`, `color`, `dimension`, `disabled`, `type` etc.).
 * `isShow` controla a visibilidade; `onClick` recebe o evento e,
 * em seguida, o diálogo é fechado (mesmo comportamento do `onClose`).
 */
export interface DialogsButtonConfig extends ButtonProps {
  isShow?: boolean;
}

/** Par de botões de ação: `left` e `right` da barra de ações. */
export interface DialogsButtons {
  left?: DialogsButtonConfig;
  right?: DialogsButtonConfig;
}

export interface DialogsProps {
  /** Conteúdo do corpo do diálogo (texto, listas, formulários etc.). */
  children?: React.ReactNode;
  /** Título do diálogo; quando definido, vira `aria-labelledby` do dialog. */
  title?: React.ReactNode;
  /** Tag do título semântico. Padrão: `h2`. */
  titleAs?: HeadingTag;
  /** Ícone de destaque no cabeçalho. Padrão: ícone de fechar. */
  icon?: React.ReactNode;
  /** Botões de ação (`left` e `right`). Omita para não renderizar a barra. */
  buttons?: DialogsButtons;
  /**
   * Posição dos botões de ação na variante `basic`:
   * - `"column"` (padrão): empilhados, um em cima do outro,
   *   com largura total (padrão M3).
   * - `"row"`: lado a lado, alinhados à direita.
   * Na variante `fullscreen` as ações são sempre em linha.
   */
  buttonsActionsDirection?: "column" | "row";
  /**
   * Posição horizontal dos botões de ação quando `buttonsActionsDirection`
   * é `"row"` (mesma semântica do `justify-content` do CSS):
   * - `"between"` (padrão): um botão em cada ponta (equivale a
   *   `space-between`).
   * - `"end"`: os botões juntos, lado a lado na ponta final
   *   (equivale a `flex-end`; padrão M3).
   */
  buttonsActionsPosition?: "between" | "end";
  /** controla a abertura do diálogo. */
  open?: boolean;
  /** chamado ao fechar (Esc, clique no scrim, botão de fechar ou ações). */
  onClose?: () => void;
  /** Variante do diálogo. Padrão: `basic`. */
  variant?: DialogsVariant;
  /** Largura da variante `basic`. Padrão: `medium`. */
  size?: DialogsSize;
  /** sombra do diálogo (elevation M3). */
  shadow?: ShadowProps | string;
  /**
   * Quando `true`, o clique no scrim (área escura ao redor)
   * fecha o diálogo. Padrão: `true`.
   */
  closeOnScrimClick?: boolean;
  /**
   * Quando `true`, a tecla `Escape` fecha o diálogo.
   * Padrão: `true`.
   */
  closeOnEscape?: boolean;
  /**
   * Quando `true`, o foco fica preso dentro do diálogo enquanto aberto
   * (focus trap) e é restaurado ao elemento anterior ao fechar.
   * Padrão: `true`.
   */
  trapFocus?: boolean;
  /** classe extra no root (scrim). */
  className?: string;
}

/**
 * Dialogs — diálogo modal seguindo o Material Design 3.
 *
 * Renderizado via portal em `document.body`, com scrim, focus trap,
 * fechamento por Esc/clique no scrim e atributos de acessibilidade
 * (`role="dialog"`, `aria-modal`, `aria-labelledby`).
 *
 * Variantes:
 * - `basic`: caixa centralizada (raio 28dp, 280–560px de largura).
 * - `fullscreen`: tela cheia com cabeçalho e barra de ações fixos.
 */
export const Dialogs = React.memo(function Dialogs({
  children,
  title,
  titleAs: Title = "h2",
  icon,
  buttons,
  buttonsActionsDirection = "column",
  buttonsActionsPosition = "between",
  open = false,
  onClose,
  variant = "basic",
  size = "medium",
  shadow,
  closeOnScrimClick = true,
  closeOnEscape = true,
  trapFocus = true,
  className = "",
}: DialogsProps) {
  // Id sanitizado (o React emite ":" no useId, inválido em alguns contextos)
  const titleId = useId().replace(/:/g, "");

  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // SSR guard: `createPortal(..., document.body)` só roda no cliente.
  // Sem isso, render server-side com `open` inicial `true` quebra.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Elevation da sombra como variável namespaced (--dlg-elevation)
  const styleVars = useMemo<React.CSSProperties>(
    () => ({ "--dlg-elevation": resolveShadow(shadow) } as React.CSSProperties),
    [shadow],
  );

  const rootClasses = useMemo(
    () =>
      [
        styles.container,
        styles[variant],
        variant === "basic" && styles[size],
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [variant, size, className],
  );

  // Classes dos botões de ação: tipografia de label padrão + borda outline
  // (2px) quando a variante é `text` (padrão do layout empilhado do basic).
  const getActionClasses = useCallback(
    (btn?: DialogsButtonConfig) =>
      [
        styles.actionButton,
        btn?.variant === "text" && styles.actionButtonOutline,
      ]
        .filter(Boolean)
        .join(" "),
    [],
  );

  const handleRequestClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  // Clique no scrim fecha apenas quando o alvo é o próprio scrim
  const handleScrimMouseDown = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnScrimClick && event.target === event.currentTarget) {
        handleRequestClose();
      }
    },
    [closeOnScrimClick, handleRequestClose],
  );

  // Clique nos botões de ação: executa o callback do Button e fecha o diálogo
  const handleActionClick = useCallback(
    (onClick?: ButtonProps["onClick"]) =>
      (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        handleRequestClose();
      },
    [handleRequestClose],
  );

  // Fecha com a tecla Escape.
  useEffect(() => {
    if (!open || !closeOnEscape) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        handleRequestClose();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeOnEscape, handleRequestClose]);

  // Focus trap + restauração de foco + trava o scroll do fundo.
  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const dialog = dialogRef.current;

    // Foca o próprio diálogo (não o primeiro botão): assim o X não recebe
    // anel de foco visível ao abrir, e o Tab avança naturalmente pelo conteúdo.
    const focusTimer = window.setTimeout(() => {
      dialog?.focus();
    }, 0);

    // Trap via utilitário compartilhado (mesmo comportamento do drawer do Header).
    const releaseTrap = trapFocus ? trapTabInside(dialogRef) : () => {};

    // Lock por contador de referência: suporta múltiplos modais simultâneos.
    lockScroll();

    return () => {
      window.clearTimeout(focusTimer);
      releaseTrap();
      releaseScrollLock();
      // Devolve o foco ao elemento de origem (manter a acessibilidade) sem
      // exibir anel de foco visível — `focusVisible: false` evita que o
      // botão de abrir fique "selecionado" após fechar com Esc.
      previouslyFocused.current?.focus?.({
        preventScroll: true,
        focusVisible: false,
      });
    };
  }, [open, trapFocus]);

  // SSR (Next.js): sem `document`, não há para onde portar o portal.
  if (!open || !mounted) return null;

  const leftButton = buttons?.left;
  const rightButton = buttons?.right;
  const hasActions = Boolean(leftButton?.isShow || rightButton?.isShow);

  return createPortal(
    <div className={rootClasses} onMouseDown={handleScrimMouseDown}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        style={styleVars}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
      >
        <div className={styles.header}>
          {/* Ordem do DOM: título primeiro (leitura/ordem de tabulação),
              botão de fechar por último, à direita (padrão M3). */}
          {title && (
            <Title id={titleId} className={styles.title}>
              {title}
            </Title>
          )}
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Fechar diálogo"
            onClick={handleRequestClose}
          >
            {icon ?? <CloseIcon />}
          </button>
        </div>

        {children && <div className={styles.body}>{children}</div>}

        {hasActions && (
          <div
            className={
              buttonsActionsDirection === "column"
                ? styles.actionsStacked
                : buttonsActionsPosition === "end"
                  ? styles.actionsEnd
                  : styles.actions
            }
          >
            {leftButton?.isShow && (
              <Button
                {...leftButton}
                className={getActionClasses(leftButton)}
                label={leftButton.label ?? ""}
                variant={leftButton.variant ?? "text"}
                onClick={handleActionClick(leftButton.onClick)}
              />
            )}
            {rightButton?.isShow && (
              <Button
                {...rightButton}
                className={getActionClasses(rightButton)}
                label={rightButton.label ?? ""}
                variant={rightButton.variant ?? "filled"}
                onClick={handleActionClick(rightButton.onClick)}
              />
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
});