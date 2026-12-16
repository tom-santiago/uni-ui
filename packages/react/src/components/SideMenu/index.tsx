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

/** Lib border color names -> theme tokens (--md-sys-color-*). */
const BORDER_COLOR_VARS: Record<BorderColorNamesTypes, string> = {
  primary: "var(--md-sys-color-primary)",
  secondary: "var(--md-sys-color-secondary)",
  error: "var(--md-sys-color-error)",
  notFocus: "var(--md-sys-color-outline)",
};

/**
 * SideMenu - uni-ui-react sidebar navigation menu.
 *
 * Features:
 * - Items can have: icon only, text only, or icon + text.
 * - Collapsible: in collapsed mode shows only icons (tooltip via title).
 * - Responsive: collapses automatically on small screens (when `responsive`).
 * - Manually controllable via the `collapsed` prop.
 * - Position: left side (default) or right.
 * - Submenus: items with `children` open a nested list.
 *   - `submenuMode="accordion"` (default): expands below the item.
 *   - `submenuMode="flyout"`: opens as a side popover (to the right when
 *     the menu is on the left, to the left when on the right).
 *   - When the menu is collapsed (manual or responsive), the submenu
 *     ALWAYS opens as a flyout, regardless of `submenuMode`.
 * - Optional badge (count) and disabled state.
 *
 * Styling (same structure as Button):
 * - Props: appearance, text, border, shadow, dimension.
 * - Uses theme tokens directly (--md-sys-color-*) and CSS Modules classes.
 *
 * Accessibility:
 * - <nav> with aria-label
 * - aria-current="true" on the active item
 * - aria-expanded on items with a submenu
 * - Keyboard navigation (native buttons)
 */

export interface SideMenuItem {
  /** Unique item id (used in `value`/`onChange`). */
  id: string;
  /** Item label. Optional - when omitted, the item shows only the icon. */
  label?: string;
  /** Icon. Optional - when omitted, the item shows only the text. */
  icon?: React.ReactNode;
  /** Optional badge (e.g. notification count). */
  badge?: string | number;
  /** Disables the item. */
  disabled?: boolean;
  /**
   * Sub-options. If present, the item becomes an "expandable menu" (accordion).
   * Children are shown nested when the item is expanded.
   */
  children?: SideMenuItem[];
}

export interface SideMenuAppearance {
  /** Accent color of the active item. Default: "primary". */
  background?: ColorNamesTypes;
  /** Component size. Default: "medium". */
  size?: SizesNamesTypes;
  /**
   * Forces the collapsed state (icons only).
   * - `true`: always collapsed.
   * - `false`: always expanded.
   * - `undefined`: follows the responsive behavior (if `responsive`).
   */
  collapsed?: boolean;
}

/**
 * How submenus (items with `children`) expand.
 * - "accordion" (default): nested list below the item.
 * - "flyout": side popover - opens to the right when the menu is on the
 *   left, and to the left when the menu is on the right.
 */
export type SideMenuSubmenuMode = "accordion" | "flyout";

export interface SideMenuProps {
  /** List of menu items. */
  items: SideMenuItem[];
  /** Active item id (controlled). */
  value?: string;
  /** Called with the selected item id. */
  onChange?: (id: string) => void;
  /** Menu side. Default: "left". */
  side?: "left" | "right";
  /**
   * How submenus expand. Default: "accordion".
   * - "accordion": nested list below the item.
   * - "flyout": side popover (right when `side="left"`, left when `side="right"`).
   */
  submenuMode?: SideMenuSubmenuMode;
  /**
   * When `true` (default), the menu collapses automatically on small
   * screens - mobile and portrait tablet (width <= 1024px) - showing
   * only the icons.
   * The `appearance.collapsed` prop takes priority over responsive mode.
   */
  responsive?: boolean;
  /** Appearance of the component (color, size and collapsed state). */
  appearance?: SideMenuAppearance;
  /** Style of the item text. */
  text?: TextAppearanceProps;
  /** Container border style. */
  border?: BorderAppearanceProps;
  /** Container shadow. */
  shadow?: ShadowProps | string;
  /** Custom container dimensions. */
  dimension?: DimensionProps;
  /** Extra content at the top (e.g. logo, avatar, title). */
  header?: React.ReactNode;
  /** Extra content in the footer (e.g. profile, logout). */
  footer?: React.ReactNode;
  /** Accessible label for the menu. Default: "Side menu". */
  ariaLabel?: string;
  /** Extra CSS class applied to the container. */
  className?: string;
}

/** Chevron used to indicate items with a submenu. */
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
  ariaLabel = "Side menu",
  className,
}) => {
  const collapsed = appearance?.collapsed; // undefined = responsive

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
    // Inline border ONLY with the `border` prop: without it, the container
    // stays clean (in the Header drawer, a flat list; in a standalone
    // sidebar, just the subtle right divider from the CSS). The previous
    // defaults ("solid"/1px) created borders on all 4 sides, overriding
    // the CSS.
    ...(border?.width != null ? { borderWidth: `${border.width}px` } : {}),
    ...(border?.style != null ? { borderStyle: border.style } : {}),
    // Color resolved to the theme token ("primary"/"secondary"/"error"
    // are library names, not valid CSS values).
    ...(border?.color != null
      ? { borderColor: BORDER_COLOR_VARS[border.color] }
      : {}),
    ...resolveDimensionStyle(dimensionResolved),
  } as React.CSSProperties;

  // Detects the responsive state (<=1024px) to know whether the menu is
  // actually collapsed - so the submenu can open as a flyout.
  const [isNarrow, setIsNarrow] = useState(false);
  useEffect(() => {
    if (!responsive) return;
    const mq = window.matchMedia("(max-width: 1024px)");
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [responsive]);

  // Actual collapsed state: forced via prop OR responsive on small screens.
  const isCollapsed =
    collapsed === true || (responsive && collapsed === undefined && isNarrow);

  // When collapsed, the submenu ALWAYS opens as a flyout (side popover),
  // since the nested accordion has no space to be displayed.
  const isFlyout = submenuMode === "flyout" || isCollapsed;

  // Internal state of open submenus (accordion).
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Container ref to detect outside clicks (closes the flyout).
  const containerRef = useRef<HTMLElement>(null);

  // When toggling the collapsed state, closes any open submenu
  // (avoids a flyout "leaking" like an accordion when expanding the menu).
  useEffect(() => {
    setExpandedIds(new Set());
  }, [isCollapsed]);

  // In flyout mode, closes the submenu on an outside click.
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
    // Active item: its own id OR (has children and some child is the active value)
    const isActive =
      value === item.id ||
      (hasChildren && item.children!.some((child) => child.id === value));
    const isExpanded = expandedIds.has(item.id);

    // Item with submenu: expand instead of selecting.
    const handleClick = () => {
      if (item.disabled) return;
      if (hasChildren) {
        toggleExpanded(item.id);
      } else {
        onChange?.(item.id);
        // In flyout mode, close the flyout when selecting an item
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
          {/* Icon */}
          {item.icon && <span className={styles.icon}>{item.icon}</span>}

          {/* Label */}
          {item.label && <span className={styles.label}>{item.label}</span>}

          {/* Badge */}
          {item.badge !== undefined && (
            <span
              className={`${styles.badge} ${isActive ? styles.badgeActive : ""}`}
            >
              {item.badge}
            </span>
          )}

          {/* Chevron (only items with a submenu) */}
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
      {/* Header */}
      {header && <div className={styles.header}>{header}</div>}

      {/* Item list */}
      <ul className={styles.list} role="list">
        {items.map((item) => renderItem(item, 0))}
      </ul>

      {/* Footer */}
      {footer && <div className={styles.footer}>{footer}</div>}
    </nav>
  );
};
