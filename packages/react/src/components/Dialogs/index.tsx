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
 * Dialog variants, following Material Design 3:
 * - `basic`: centered box with 28dp radius, width between 280dp and 560dp.
 * - `fullscreen`: fills the whole screen, with fixed header and actions bar.
 */
export type DialogsVariant = "basic" | "fullscreen";

/**
 * Dialog sizes (apply to the width of the `basic` variant):
 * - `small`: minimum width (280px).
 * - `medium`: middle width (400px).
 * - `large`: maximum width (560px).
 */
export type DialogsSize = "small" | "medium" | "large";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/**
 * Configuration for each dialog action button.
 * Extends `ButtonProps` - all Button props are passed through to the
 * button (`variant`, `color`, `dimension`, `disabled`, `type`, etc.).
 * `isShow` controls visibility; `onClick` receives the event and then
 * the dialog is closed (same behavior as `onClose`).
 */
export interface DialogsButtonConfig extends ButtonProps {
  isShow?: boolean;
}

/** Pair of action buttons: `left` and `right` of the actions bar. */
export interface DialogsButtons {
  left?: DialogsButtonConfig;
  right?: DialogsButtonConfig;
}

export interface DialogsProps {
  /** Dialog body content (text, lists, forms, etc.). */
  children?: React.ReactNode;
  /** Dialog title; when set, it becomes the dialog's `aria-labelledby`. */
  title?: React.ReactNode;
  /** Semantic heading tag. Default: `h2`. */
  titleAs?: HeadingTag;
  /** Highlight icon in the header. Default: close icon. */
  icon?: React.ReactNode;
  /** Action buttons (`left` and `right`). Omit to skip rendering the bar. */
  buttons?: DialogsButtons;
  /**
   * Position of the action buttons in the `basic` variant:
   * - `"column"` (default): stacked, one above the other,
   *   full width (M3 default).
   * - `"row"`: side by side, right-aligned.
   * In the `fullscreen` variant actions are always in a row.
   */
  buttonsActionsDirection?: "column" | "row";
  /**
   * Horizontal position of the action buttons when `buttonsActionsDirection`
   * is `"row"` (same semantics as CSS `justify-content`):
   * - `"between"` (default): one button at each end (equivalent to
   *   `space-between`).
   * - `"end"`: buttons together, side by side at the end edge
   *   (equivalent to `flex-end`; M3 default).
   */
  buttonsActionsPosition?: "between" | "end";
  /** controls the dialog open state. */
  open?: boolean;
  /** called on close (Esc, scrim click, close button or actions). */
  onClose?: () => void;
  /** Dialog variant. Default: `basic`. */
  variant?: DialogsVariant;
  /** Width of the `basic` variant. Default: `medium`. */
  size?: DialogsSize;
  /** dialog shadow (M3 elevation). */
  shadow?: ShadowProps | string;
  /**
   * When `true`, clicking the scrim (dark area around) closes the
   * dialog. Default: `true`.
   */
  closeOnScrimClick?: boolean;
  /**
   * When `true`, the `Escape` key closes the dialog.
   * Default: `true`.
   */
  closeOnEscape?: boolean;
  /**
   * When `true`, focus is trapped inside the dialog while open
   * (focus trap) and is restored to the previous element on close.
   * Default: `true`.
   */
  trapFocus?: boolean;
  /** Extra class on the root (scrim). */
  className?: string;
}

/**
 * Dialogs - modal dialog following Material Design 3.
 *
 * Rendered via portal into `document.body`, with scrim, focus trap,
 * closing via Esc/scrim click and accessibility attributes
 * (`role="dialog"`, `aria-modal`, `aria-labelledby`).
 *
 * Variants:
 * - `basic`: centered box (28dp radius, 280-560px wide).
 * - `fullscreen`: full screen with fixed header and actions bar.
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
  // Sanitized id (React emits ":" in useId, invalid in some contexts)
  const titleId = useId().replace(/:/g, "");

  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // SSR guard: `createPortal(..., document.body)` only runs on the client.
  // Without it, server-side rendering with initial `open` true breaks.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Shadow elevation as a namespaced variable (--dlg-elevation)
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

  // Action button classes: standard label typography + outline border
  // (2px) when the variant is `text` (standard for the basic stacked layout).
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

  // Scrim click closes only when the target is the scrim itself
  const handleScrimMouseDown = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnScrimClick && event.target === event.currentTarget) {
        handleRequestClose();
      }
    },
    [closeOnScrimClick, handleRequestClose],
  );

  // Action button click: runs the Button callback and closes the dialog
  const handleActionClick = useCallback(
    (onClick?: ButtonProps["onClick"]) =>
      (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        handleRequestClose();
      },
    [handleRequestClose],
  );

  // Closes with the Escape key.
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

  // Focus trap + focus restoration + locks background scroll.
  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const dialog = dialogRef.current;

    // Focuses the dialog itself (not the first button): this way the X does
    // not receive a visible focus ring on open, and Tab moves naturally
    // through the content.
    const focusTimer = window.setTimeout(() => {
      dialog?.focus();
    }, 0);

    // Trap via shared utility (same behavior as the Header drawer).
    const releaseTrap = trapFocus ? trapTabInside(dialogRef) : () => {};

    // Ref-counted lock: supports multiple simultaneous modals.
    lockScroll();

    return () => {
      window.clearTimeout(focusTimer);
      releaseTrap();
      releaseScrollLock();
      // Returns focus to the source element (keep accessibility) without
      // showing a focus ring - `focusVisible: false` prevents the open
      // button from staying "selected" after closing with Esc.
      previouslyFocused.current?.focus?.({
        preventScroll: true,
        focusVisible: false,
      });
    };
  }, [open, trapFocus]);

  // SSR (Next.js): without `document`, there is nowhere to portal to.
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
          {/* DOM order: title first (reading/tab order), close button
              last, on the right (M3 standard). */}
          {title && (
            <Title id={titleId} className={styles.title}>
              {title}
            </Title>
          )}
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Close dialog"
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