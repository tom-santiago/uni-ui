import React from "react";
import {
  Animated,
  Pressable,
  Text as RNText,
  View as RNView,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import {
  getNativeShadowStyle,
  getPadding,
  TYPE_SCALE,
  type ColorNamesTypes,
  type DimensionProps,
  type PaddingSizeNamesTypes,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";
import { ChevronDownIcon } from "../../icons";

/** Um item do accordion. */
export interface AccordionItem {
  /** Unique item id (used in `expanded`/`onExpand`). */
  id: string;
  /** Title shown in the item header. */
  title: React.ReactNode;
  /** Content shown when the item is expanded. */
  content: React.ReactNode;
  /** Optional icon shown to the left of the title. */
  icon?: React.ReactNode;
  /** Disables the item (prevents expansion). */
  disabled?: boolean;
}

/** Variantes visuais do Accordion. */
export type AccordionVariant = "list" | "card";

export interface AccordionProps {
  /** Visual variant of the accordion. Default: `"list"`. */
  variant?: AccordionVariant;
  /** Custom container dimensions (numbers only = px in RN). */
  dimension?: DimensionProps;
  /** Accessible label for the group. Default: "Accordion". */
  label?: string;
  /** Item header color (default `"primary"`). */
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  /** Lista de itens do accordion. */
  items: AccordionItem[];
  /**
   * Ids of expanded items (controlled).
   * When omitted, the component manages its own state (uncontrolled).
   */
  expanded?: string[];
  /** Called with the new list of expanded ids. */
  onExpand?: (ids: string[]) => void;
  /** Allows keeping multiple items open (default: one at a time). */
  allowMultiple?: boolean;
  /** Shows dividers between items. Default: `true`. */
  dividers?: boolean;
  /** Additional container style. */
  style?: StyleProp<ViewStyle>;
}

/** Open/close transition duration (matches the web CSS 250ms). */
const COLLAPSE_MS = 250;

/** `DimensionProps` → RN style (only numeric/px values apply). */
function resolveDimension(dimension?: DimensionProps): ViewStyle {
  const px = (value: number | string | undefined): number | undefined =>
    typeof value === "number" ? value : undefined;
  if (!dimension) return {};
  const { width, height, minWidth, maxWidth, minHeight, maxHeight } = dimension;
  const w = px(width);
  const h = px(height);
  const minW = px(minWidth);
  const maxW = px(maxWidth);
  const minH = px(minHeight);
  const maxH = px(maxHeight);
  return {
    ...(w !== undefined && { width: w }),
    ...(h !== undefined && { height: h }),
    ...(minW !== undefined && { minWidth: minW }),
    ...(maxW !== undefined && { maxWidth: maxW }),
    ...(minH !== undefined && { minHeight: minH }),
    ...(maxH !== undefined && { maxHeight: maxH }),
  };
}

/** M3 fallbacks ("light" scheme) for use outside a ThemeProvider. */
const FALLBACK = {
  primary: LIGHT.primary,
  onPrimary: LIGHT.onPrimary,
  outlineVariant: LIGHT.outlineVariant,
  surfaceContainer: LIGHT.surfaceContainer,
  surfaceContainerHighest: LIGHT.surfaceContainerHighest,
  outline: LIGHT.outline,
  shadow: LIGHT.shadow,
};

/** Decorative colors shared across rows (fixed by design). */
interface RowColors {
  /** Resolved header color (`bg`/`fg` pair from the `color` token). */
  headerBg: string;
  headerFg: string;
  /** Divider color (outlineVariant). */
  dividerColor: string;
  /** Disabled header background (surfaceContainerHighest). */
  disabledBg: string;
  /** Disabled header/icon text color (outline). */
  disabledFg: string;
  /** Item background in the `card` variant (surfaceContainer). */
  cardBg: string;
  /** Shadow color of the `card` item. */
  cardShadow: string;
}

/**
 * "+/−" indicator for the `list` variant — two bars; the vertical one
 * rotates and fades when open (mirrors the web `ToggleIcon`).
 */
const ToggleIcon: React.FC<{ expanded: boolean; color: string }> = ({
  expanded,
  color,
}) => {
  // 1 = vertical bar visible at 90deg (forms "+"); 0 = hidden ("−").
  const barAnim = React.useRef(new Animated.Value(expanded ? 0 : 1)).current;
  React.useEffect(() => {
    Animated.timing(barAnim, {
      toValue: expanded ? 0 : 1,
      duration: COLLAPSE_MS,
      useNativeDriver: true,
    }).start();
  }, [expanded, barAnim]);

  const rotate = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "90deg"],
  });
  const opacity = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <RNView
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        // Approximation of the web state-layer: shadow at ~12% opacity.
        backgroundColor: "rgba(0,0,0,0.1)",
      }}
    >
      <RNView style={{ width: 12, height: 2, borderRadius: 1, backgroundColor: color }} />
      <Animated.View
        style={{
          position: "absolute",
          width: 12,
          height: 2,
          borderRadius: 1,
          backgroundColor: color,
          opacity,
          transform: [{ rotate }],
        }}
      />
    </RNView>
  );
};

/** Chevron da variante `card` — gira 180deg ao abrir. */
const CardChevron: React.FC<{ expanded: boolean; color: string }> = ({
  expanded,
  color,
}) => {
  const anim = React.useRef(new Animated.Value(expanded ? 1 : 0)).current;
  React.useEffect(() => {
    Animated.timing(anim, {
      toValue: expanded ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [expanded, anim]);

  const rotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ transform: [{ rotate }] }}
    >
      <ChevronDownIcon size={20} color={color} />
    </Animated.View>
  );
};

interface AccordionItemRowProps {
  item: AccordionItem;
  isOpen: boolean;
  variant: AccordionVariant;
  colors: RowColors;
  /** Shows a top divider between items. */
  showDivider: boolean;
  /** Stable toggle callback. */
  onToggle: (id: string) => void;
  /** Additional row style. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Accordion row (header + panel). Memoized: only re-renders when the
 * item's props actually change.
 */
const AccordionItemRow: React.FC<AccordionItemRowProps> = React.memo(
  ({ item, isOpen, variant, colors, showDivider, onToggle, style }) => {
    const card = variant === "card";
    const disabled = Boolean(item.disabled);

    // Panel: conditional rendering + fade-in (native approximation of
    // the web CSS height transition).
    const [mounted, setMounted] = React.useState(isOpen);
    const fadeAnim = React.useRef(new Animated.Value(isOpen ? 1 : 0)).current;
    React.useEffect(() => {
      if (isOpen) setMounted(true);
      Animated.timing(fadeAnim, {
        toValue: isOpen ? 1 : 0,
        duration: COLLAPSE_MS,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && !isOpen) setMounted(false);
      });
    }, [isOpen, fadeAnim]);

    const titleStyle = React.useMemo<StyleProp<TextStyle>>(() => {
      const type = TYPE_SCALE["body-medium"];
      return {
        flex: 1,
        fontSize: type.fontSize,
        lineHeight: type.lineHeight,
        letterSpacing: type.letterSpacing,
        fontWeight: type.fontWeight as TextStyle["fontWeight"],
        color: disabled ? colors.disabledFg : colors.headerFg,
      };
    }, [colors.headerFg, colors.disabledFg, disabled]);

    const iconColor = disabled ? colors.disabledFg : colors.headerFg;

    return (
      <RNView
        style={[
          card
            ? {
                borderRadius: 12,
                overflow: "hidden",
                backgroundColor: colors.cardBg,
                ...getNativeShadowStyle(1, colors.cardShadow),
              }
            : showDivider
              ? { borderTopWidth: 1, borderTopColor: colors.dividerColor }
              : undefined,
          style,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isOpen, disabled }}
          disabled={disabled}
          onPress={() => onToggle(item.id)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            paddingVertical: card ? 18 : 16,
            paddingHorizontal: card ? 20 : 4,
            // Disabled: use the surface-container-highest token instead of opacity,
            // matching the rest of the library's disabled design.
            backgroundColor: disabled ? colors.disabledBg : colors.headerBg,
          }}
        >
          {item.icon != null && <RNView>{item.icon}</RNView>}
          <RNText style={titleStyle}>{item.title}</RNText>
          {card ? (
            <CardChevron expanded={isOpen} color={iconColor} />
          ) : (
            <ToggleIcon expanded={isOpen} color={iconColor} />
          )}
        </Pressable>

        {mounted && (
          <Animated.View
            style={{
              opacity: fadeAnim as unknown as ViewStyle["opacity"],
              paddingHorizontal: card ? 20 : 4,
              paddingTop: 12,
              paddingBottom: 16,
            }}
          >
            {item.content}
          </Animated.View>
        )}
      </RNView>
    );
  },
);
AccordionItemRow.displayName = "AccordionItemRow";

/**
 * Accordion — list of expansive items (Material 3), mirroring the web
 * Accordion: `"list"` variants (dividers + "+/−" indicator) and
 * `"card"` (raised items + chevron), controlled/uncontrolled `expanded`
 * handling, and `allowMultiple` support.
 *
 * Differences from the web in RN:
 * - the panel uses conditional rendering + fade (the height transition
 *   via `grid-template-rows` and the scroll compensation are DOM-only);
 * - the `className` and ARIA role props have no direct analog.
 *
 * @example
 * ```tsx
 * <Accordion
 *   items={[{ id: "a", title: "Item A", content: <Text>Content</Text> }]}
 *   variant="card"
 *   allowMultiple
 * />
 * ```
 */
export const Accordion = React.memo(function Accordion({
  items,
  expanded,
  onExpand,
  dimension,
  variant = "list",
  color = "primary",
  label = "Accordion",
  allowMultiple,
  dividers = true,
  padding = "extra_small",
  style,
}: AccordionProps) {
  const theme = useThemeOptional()?.theme as object | undefined;
  const multipleEnabled = allowMultiple ?? false;

  // Header color pair (same convention as the web's
  // `resolveM3ColorPair`): base token + `on-*` contrast, with M3
  // fallbacks.
  const colors = React.useMemo<RowColors>(() => {
    const pair = theme ? resolveThemeColorPair(theme, color) : null;
    return {
      headerBg: pair?.bg ?? FALLBACK.primary,
      headerFg: pair?.fg ?? FALLBACK.onPrimary,
      dividerColor:
        (theme ? resolveThemeColor(theme, "outline-variant") : undefined) ??
        FALLBACK.outlineVariant,
      disabledBg:
        (theme ? resolveThemeColor(theme, "surface-container-highest") : undefined) ??
        FALLBACK.surfaceContainerHighest,
      disabledFg:
        (theme ? resolveThemeColor(theme, "outline") : undefined) ??
        FALLBACK.outline,
      cardBg:
        (theme ? resolveThemeColor(theme, "surface-container") : undefined) ??
        FALLBACK.surfaceContainer,
      cardShadow: (theme ? resolveThemeColor(theme, "shadow") : undefined) ?? FALLBACK.shadow,
    };
  }, [theme, color]);

  // Internal state (uncontrolled mode).
  const [internalExpanded, setInternalExpanded] = React.useState<string[]>([]);

  const isControlled = expanded !== undefined;
  const expandedIds = isControlled ? expanded : internalExpanded;

  // Mirrors current state in a ref so the toggle callback stays stable
  // (same pattern as Button): the memoized rows depend only on it.
  const stateRef = React.useRef({ expandedIds, isControlled, multipleEnabled, onExpand });
  React.useEffect(() => {
    stateRef.current = { expandedIds, isControlled, multipleEnabled, onExpand };
  }, [expandedIds, isControlled, multipleEnabled, onExpand]);

  const handleToggle = React.useCallback((id: string) => {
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

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(() => {
    const [, px] = getPadding(padding);
    return {
      width: "100%",
      paddingHorizontal: px,
      ...(variant === "card" ? { gap: 12 } : {}),
      ...resolveDimension(dimension),
    };
  }, [variant, padding, dimension]);

  const isCard = variant === "card";

  return (
    <RNView accessibilityLabel={label} style={[containerStyle, style]}>
      {items.map((item, index) => (
        <AccordionItemRow
          key={item.id}
          item={item}
          isOpen={expandedIds.includes(item.id)}
          variant={variant}
          colors={colors}
          showDivider={dividers && !isCard && index > 0}
          onToggle={handleToggle}
        />
      ))}
    </RNView>
  );
});