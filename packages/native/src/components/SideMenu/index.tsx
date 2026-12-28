import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text as RNText,
  View as RNView,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import {
  type DimensionProps,
  type TextAppearanceProps,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import {
  resolveThemeColor,
  resolveThemeColorPair,
} from "../../theme/themeColors";
import { ChevronDownIcon, ChevronRightIcon } from "../../icons";

/**
 * SideMenu item. Same API as the web — supports icon + label, badge,
 * disabled state, and sub-options (`children`, displayed as a nested
 * accordion).
 */
export interface SideMenuItem {
  /** Unique item id (used in `value`/`onChange`). */
  id: string;
  /** Item label. Optional — when omitted, only the icon is shown. */
  label?: string;
  /** Icon. Optional — when omitted, only the text is shown. */
  icon?: React.ReactNode;
  /** Optional badge (e.g. notification count). */
  badge?: string | number;
  /** Disables the item. */
  disabled?: boolean;
  /**
   * Sub-options. When present, the item becomes an "expansible menu"
   * (accordion): children are displayed nested when expanded.
   */
  children?: SideMenuItem[];
}

export interface SideMenuAppearance {
  /**
   * M3 token used for the active item highlight (tonal mode).
   * Default: `"secondary"` → `secondary-container` /
   * `on-secondary-container` pair.
   */
  background?: string;
  /**
   * Forces the collapsed state (icons only).
   * - `true`: always collapsed.
   * - `false`/`undefined`: expanded.
   *
   * Note: the web's responsive mode (`responsive`) does not exist in RN —
   * the drawer has a fixed width and always shows labels.
   */
  collapsed?: boolean;
}

export interface SideMenuProps {
  /** List of menu items. */
  items: SideMenuItem[];
  /**
   * Controls the drawer open state (on the web the menu is a fixed
   * sidebar; in RN the component is an overlay drawer, so it needs
   * `open`/`onClose` like any Modal-based drawer).
   */
  open: boolean;
  /** Called when the drawer is closed (backdrop / Android back). */
  onClose?: () => void;
  /** Active item id (controlled). */
  value?: string;
  /** Called with the selected item's id (leaf items only). */
  onChange?: (id: string) => void;
  /**
   * Menu side. Default: `"left"`. (The web's `side` remains; only the
   * animation direction changes.)
   */
  side?: "left" | "right";
  /** Component appearance (active item highlight and collapse). */
  appearance?: SideMenuAppearance;
  /** Item text style (semantic color, weight, and size). */
  text?: TextAppearanceProps;
  /** Custom panel dimensions (numbers only = px in RN). */
  dimension?: DimensionProps;
  /** Extra content at the top (e.g. logo, avatar, title). */
  header?: React.ReactNode;
  /** Extra content in the footer (e.g. profile, logout). */
  footer?: React.ReactNode;
  /** Accessible label for the menu. Default: "Side menu". */
  ariaLabel?: string;
  /** Additional panel style (replaces the web's `className`). */
  style?: StyleProp<ViewStyle>;
}

/** Collapsed panel width (icons only). */
const COLLAPSED_WIDTH = 72;
/** Expanded panel width (default when `dimension.width` is not a number). */
const EXPANDED_WIDTH = 280;
/** Slide animation duration (simplified M3 easing). */
const SLIDE_MS = 250;

/**
 * SideMenu — Material 3 side menu (drawer) for React Native.
 *
 * Differences from the web (`packages/react`):
 * - On the web the SideMenu is a static sidebar in the page; in RN it
 *   is a **drawer** (`Modal` with lateral slide + backdrop), so it gains
 *   the `open`/`onClose` props.
 * - `submenuMode="flyout"` was **removed**: flyout is a browser hover
 *   concept with no touch analog. Submenus are always accordions
 *   (nested expansion below the item).
 * - The responsive mode (`responsive`, auto-collapse at ≤1024px) was
 *   **removed**: in RN the drawer has a fixed width and no auto-collapse
 *   — use `appearance.collapsed` directly.
 * - `border`/`shadow` (of the container) do not exist: the panel is a
 *   smooth surface, like the web drawer.
 */
export const SideMenu: React.FC<SideMenuProps> = ({
  items,
  open,
  onClose,
  value,
  onChange,
  side = "left",
  appearance,
  text,
  dimension,
  header,
  footer,
  ariaLabel = "Side menu",
  style,
}) => {
  const themeCtx = useThemeOptional();
  const theme = themeCtx?.theme;

  const collapsed = appearance?.collapsed === true;
  const panelWidth =
    (collapsed
      ? typeof dimension?.width === "number"
        ? dimension.width
        : COLLAPSED_WIDTH
      : typeof dimension?.width === "number"
        ? dimension.width
        : EXPANDED_WIDTH);

  // Controls Modal mounting + enter/exit animation: the drawer slides
  // on open and on close before unmounting.
  const [mounted, setMounted] = useState(false);
  const progress = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    if (open) {
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: SLIDE_MS,
        useNativeDriver: true,
      }).start();
    } else if (mounted) {
      Animated.timing(progress, {
        toValue: 0,
        duration: SLIDE_MS,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Collapses open submenus whenever the drawer closes/reopens.
  useEffect(() => {
    if (!open) setExpandedIds(new Set());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Internal state of expanded submenus (accordion).
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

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

  const surface = useMemo(
    () => resolveThemeColor(theme ?? {}, "surface") ?? LIGHT.surface,
    [theme],
  );
  const onSurface = theme?.onSurface ?? LIGHT.onSurface;
  const onSurfaceVariant = theme?.onSurfaceVariant ?? LIGHT.onSurfaceVariant;
  // Disabled item label uses the outline token, matching the library's
  // disabled design.
  const disabledFg = useMemo(
    () => resolveThemeColor(theme ?? {}, "outline") ?? LIGHT.outline,
    [theme],
  );
  const badgeText = useMemo(
    () =>
      resolveThemeColorPair(theme ?? {}, "primary", true)?.fg ?? LIGHT.onPrimary,
    [theme],
  );

  // Active item color pair (tonal — container/on-container).
  const activePair = useMemo(
    () =>
      resolveThemeColorPair(
        theme ?? {},
        appearance?.background ?? "secondary",
        true,
      ),
    [theme, appearance?.background],
  );

  // Semantic color for item text (the web's `text.color`).
  const textColor = useMemo(() => {
    if (text?.color) {
      return resolveThemeColor(theme ?? {}, text.color) ?? onSurface;
    }
    return onSurface;
  }, [theme, text?.color, onSurface]);

  const labelFontWeight = useMemo(() => {
    if (text?.weight == null) return undefined;
    return String(text.weight) as TextStyle["fontWeight"];
  }, [text?.weight]);

  const labelFontSize = typeof text?.size === "number" ? text.size : undefined;

  const screenWidth = Dimensions.get("window").width;
  const translateX = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0, 1],
        // Off-screen: the panel enters from the side given by `side`.
        outputRange:
          side === "left"
            ? [-panelWidth, 0]
            : [Math.min(panelWidth, screenWidth), 0],
      }),
    [progress, panelWidth, side, screenWidth],
  );

  const renderItem = (item: SideMenuItem, depth: number): React.ReactNode => {
    const hasChildren = !!item.children?.length;
    // Active item: its own id OR (has children and one child is the active value).
    const isActive =
      value === item.id ||
      (hasChildren && item.children!.some((child) => child.id === value));
    const isExpanded = expandedIds.has(item.id);

    const handleClick = () => {
      if (item.disabled) return;
      if (hasChildren) {
        toggleExpanded(item.id);
      } else {
        onChange?.(item.id);
      }
    };

    const bg = isActive && activePair ? activePair.bg : "transparent";
    const fg = isActive && activePair
      ? activePair.fg
      : item.disabled
        ? disabledFg
        : textColor;

    return (
      <RNView key={item.id}>
        <Pressable
          accessibilityRole="menuitem"
          accessibilityState={{
            selected: isActive || undefined,
            expanded: hasChildren ? isExpanded : undefined,
            disabled: item.disabled || undefined,
          }}
          accessibilityLabel={collapsed ? item.label : undefined}
          onPress={handleClick}
          style={({ pressed }) => [
            styles.item,
            collapsed && styles.itemCollapsed,
            depth > 0 && !collapsed && { paddingLeft: 16 + depth * 20 },
            { backgroundColor: bg },
            pressed && !item.disabled && { opacity: 0.7 },
          ]}
        >
          {item.icon ? <RNView style={styles.icon}>{item.icon}</RNView> : null}

          {!collapsed && item.label ? (
            <RNText
              numberOfLines={1}
              style={[
                styles.label,
                { color: fg },
                labelFontSize != null && { fontSize: labelFontSize },
                labelFontWeight != null && { fontWeight: labelFontWeight },
              ]}
            >
              {item.label}
            </RNText>
          ) : null}

          {!collapsed && item.badge !== undefined ? (
            <RNView
              style={[styles.badge, { backgroundColor: activePair?.bg ?? onSurfaceVariant }]}
            >
              <RNText style={[styles.badgeText, { color: badgeText }]}>
                {item.badge}
              </RNText>
            </RNView>
          ) : null}

          {!collapsed && hasChildren ? (
            isExpanded ? (
              <ChevronDownIcon size={16} color={fg} />
            ) : (
              <ChevronRightIcon size={16} color={onSurfaceVariant} />
            )
          ) : null}
        </Pressable>

        {/* Submenu (accordion) — the web flyout was removed in RN. */}
        {hasChildren && isExpanded ? (
          <RNView accessibilityRole="group">{item.children!.map((child) => renderItem(child, depth + 1))}</RNView>
        ) : null}
      </RNView>
    );
  };

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => onClose?.()}
    >
      <RNView style={styles.root}>
        {/* Backdrop: tap closes the drawer */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          style={styles.backdrop}
          onPress={() => onClose?.()}
        />
        <Animated.View
          accessibilityRole="menu"
          accessibilityLabel={ariaLabel}
          style={[
            styles.panel,
            side === "left" ? styles.panelLeft : styles.panelRight,
            {
              width: panelWidth,
              backgroundColor: surface,
              transform: [{ translateX }],
            },
            style,
          ]}
        >
          {header ? <RNView style={styles.header}>{header}</RNView> : null}
          <RNView style={styles.list}>{items.map((item) => renderItem(item, 0))}</RNView>
          {footer ? <RNView style={styles.footer}>{footer}</RNView> : null}
        </Animated.View>
      </RNView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: "row",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.32)", // 32% scrim — M3 drawer standard.
  },
  panel: {
    flex: 1,
    maxWidth: "85%",
    paddingTop: 52,
  },
  panelLeft: {
    // Aligned to the left; the slide uses translateX.
  },
  panelRight: {
    alignSelf: "flex-end",
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  list: {
    gap: 2,
    paddingHorizontal: 8,
  },
  footer: {
    marginTop: "auto",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  item: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 28, // M3 navigation drawer pill.
  },
  itemCollapsed: {
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  icon: {
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  badge: {
    minWidth: 20,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: LIGHT.onPrimary,
    fontSize: 11,
    fontWeight: "600",
  },
});
