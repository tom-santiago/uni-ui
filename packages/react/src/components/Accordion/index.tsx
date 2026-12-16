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

/** An accordion item. */
export interface AccordionItem {
  /** Unique item identifier (used in `expanded`/`onExpand`). */
  id: string;
  /** Title displayed in the item header. */
  title: React.ReactNode;
  /** Content displayed when the item is expanded. */
  content: React.ReactNode;
  /** Optional icon displayed on the left of the title. */
  icon?: React.ReactNode;
  /** Disables the item (does not expand). */
  disabled?: boolean;
}

/** Visual variants of the Accordion. */
export type AccordionVariant = "list" | "card";

export interface AccordionProps {
  /** Accordion visual variant. Default: `"list"`. */
  variant?: AccordionVariant;
  /** Custom container dimensions. */
  dimension?: DimensionProps;
  /** Accessible label for the group. Default: "Accordion". */
  label?: string;
  /** Item header color (default `"primary"`). */
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  /** List of accordion items. */
  items: AccordionItem[];
  /**
   * Ids of expanded items (controlled).
   * If omitted, the component manages its own state (uncontrolled).
   */
  expanded?: string[];
  /** Called with the new list of expanded ids. */
  onExpand?: (ids: string[]) => void;
  /** Allows keeping several items open (default: one at a time). */
  allowMultiple?: boolean;
  /** Shows dividers between items. Default: `true`. */
  dividers?: boolean;
  /** Additional CSS class. */
  className?: string;
}

/** Header +/- icon (the vertical bar rotates and fades when open). */
const ToggleIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => (
  <span
    className={`${styles.toggle} ${expanded ? styles.toggleOpen : ""}`}
    aria-hidden="true"
  >
    <span className={styles.toggleBar} />
    <span className={styles.toggleBar} />
  </span>
);

/** Total collapse transition duration (must match the CSS). */
const COLLAPSE_MS = 250;

interface AccordionItemRowProps {
  item: AccordionItem;
  isOpen: boolean;
  variant: AccordionVariant;
  /** ARIA ids (header/panel), already unique per accordion instance. */
  ids: { header: string; panel: string };
  /** Shows a top divider between items. */
  showDivider: boolean;
  /** Stable toggle callback (the item handles scroll compensation). */
  onToggle: (id: string) => void;
}

/**
 * Accordion row (header + panel). Memoized: only re-renders when the
 * item's props actually change.
 */
const AccordionItemRow: React.FC<AccordionItemRowProps> = React.memo(
  ({ item, isOpen, variant, ids, showDivider, onToggle }) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const scrollTimerRef = useRef<number | undefined>(undefined);

    // Cancels any pending scroll compensation on unmount
    useEffect(() => () => window.clearTimeout(scrollTimerRef.current), []);

    const handleClick = useCallback(
      () => {
        // Scroll compensation on CLOSE: when part of the collapsing
        // content is above the current scroll position, the browser
        // "pulls" the page up (the scroll jumps). We compute that part
        // and undo the offset after the collapse transition, keeping
        // the reading position stable.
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
          // `inert` removes the collapsed content from the focus/tab flow
          // and the accessibility tree during the closing animation.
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
    dividers = true,
    className,
    padding = "extra_small",
  },
) {
  // Unique ids per instance: avoids ARIA id collisions when several
  // Accordions are on the page.
  const uid = useId().replace(/:/g, "");
  const multipleEnabled = allowMultiple ?? false;

  // Malformed API warning: a controlled accordion with no way to change
  // state visually freezes.
  useEffect(() => {
    if (import.meta.env.DEV && expanded !== undefined && !onExpand) {
      console.warn(
        "Accordion: `expanded` was provided without `onExpand`; the component is controlled and its state will not change.",
      );
    }
  }, [expanded, onExpand]);

  // Variant color (Button default): any ColorNamesTypes token becomes the
  // --acc-bg/--acc-fg CSS variables, consumed by the variant headers.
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

  // Internal state (uncontrolled mode).
  const [internalExpanded, setInternalExpanded] = useState<string[]>([]);

  const isControlled = expanded !== undefined;
  const expandedIds = isControlled ? expanded : internalExpanded;

  // Ref mirroring current state so the toggle callback stays stable
  // (same pattern as Button's `isBusyRef`): the memoized rows only
  // depend on `onToggle`.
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

