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
import {
  resolveThemeColor,
  resolveThemeColorPair,
} from "../../theme/themeColors";
import { ChevronDownIcon, ChevronRightIcon } from "../../icons";

/**
 * Item do SideMenu. Mesma API do web — suporta ícone + rótulo, badge,
 * estado desabilitado e sub-opções (`children`, exibidas como
 * accordion aninhado).
 */
export interface SideMenuItem {
  /** Identificador único do item (usado em `value`/`onChange`). */
  id: string;
  /** Rótulo do item. Opcional — se omitido, exibe apenas o ícone. */
  label?: string;
  /** Ícone. Opcional — se omitido, exibe apenas o texto. */
  icon?: React.ReactNode;
  /** Badge opcional (ex.: contagem de notificações). */
  badge?: string | number;
  /** Desabilita o item. */
  disabled?: boolean;
  /**
   * Sub-opções. Se presente, o item vira um "menu expansível"
   * (accordion): os filhos são exibidos aninhados quando expandido.
   */
  children?: SideMenuItem[];
}

export interface SideMenuAppearance {
  /**
   * Token M3 usado no destaque do item ativo (modo tonal).
   * Padrão: `"secondary"` → par `secondary-container` /
   * `on-secondary-container`.
   */
  background?: string;
  /**
   * Força o estado colapsado (apenas ícones).
   * - `true`: sempre colapsado.
   * - `false`/`undefined`: expandido.
   *
   * Obs.: o modo responsivo do web (`responsive`) não existe em RN —
   * o drawer tem largura fixa e sempre mostra rótulos.
   */
  collapsed?: boolean;
}

export interface SideMenuProps {
  /** Lista de itens do menu. */
  items: SideMenuItem[];
  /**
   * Controla a abertura do drawer (no web o menu é uma sidebar fixa;
   * em RN o componente é um drawer sobreposto, então precisa de
   * `open`/`onClose` como qualquer Modal-based drawer).
   */
  open: boolean;
  /** Chamado quando o drawer é fechado (backdrop / voltar de Android). */
  onClose?: () => void;
  /** Id do item ativo (controlado). */
  value?: string;
  /** Chamado com o id do item selecionado (somente itens folha). */
  onChange?: (id: string) => void;
  /**
   * Lado do menu. Padrão: `"left"`. (O `side` do web permanece; apenas
   * a direção da animação muda.)
   */
  side?: "left" | "right";
  /** Aparência do componente (destaque do item ativo e colapso). */
  appearance?: SideMenuAppearance;
  /** Estilo do texto dos itens (cor semântica, peso e tamanho). */
  text?: TextAppearanceProps;
  /** Dimensões customizadas do painel (apenas números = px em RN). */
  dimension?: DimensionProps;
  /** Conteúdo extra no topo (ex.: logo, avatar, título). */
  header?: React.ReactNode;
  /** Conteúdo extra no rodapé (ex.: perfil, logout). */
  footer?: React.ReactNode;
  /** Rótulo acessível do menu. Padrão: "Menu lateral". */
  ariaLabel?: string;
  /** Estilo adicional do painel (substitui o `className` do web). */
  style?: StyleProp<ViewStyle>;
}

/** Largura do painel colapsado (apenas ícones). */
const COLLAPSED_WIDTH = 72;
/** Largura do painel expandido (padrão quando `dimension.width` não é número). */
const EXPANDED_WIDTH = 280;
/** Duração da animação de slide (aceleração/desaceleração M3 simplificada). */
const SLIDE_MS = 250;

/**
 * SideMenu — menu lateral (drawer) Material 3 para React Native.
 *
 * Diferenças em relação ao web (`packages/react`):
 * - No web o SideMenu é uma sidebar estática na página; em RN ele é um
 *   **drawer** (`Modal` com slide lateral + backdrop), por isso ganha
 *   as props `open`/`onClose`.
 * - `submenuMode="flyout"` foi **removido**: flyout é conceito de
 *   hover do navegador e não tem análogo em toque. Os submenus são
 *   sempre accordion (expansão aninhada abaixo do item).
 * - O modo responsivo (`responsive`, colapso automático ≤1024px) foi
 *   **removido**: em RN o drawer tem largura fixa e não há colapso
 *   automático — use `appearance.collapsed` diretamente.
 * - `border`/`shadow` (do container) não existem: o painel é uma
 *   superfície lisa, como no drawer do web.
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
  ariaLabel = "Menu lateral",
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

  // Controla montagem do Modal + animação de entrada/saída: o drawer
  // desliza ao abrir e ao fechar antes de desmontar.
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

  // Fecha submenus abertos sempre que o drawer fechar/abrir de novo.
  useEffect(() => {
    if (!open) setExpandedIds(new Set());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Estado interno dos submenus expandidos (accordion).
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
    () => resolveThemeColor(theme ?? {}, "surface") ?? "#fef7ff",
    [theme],
  );
  const onSurface = theme?.onSurface ?? "#1c1b1f";
  const onSurfaceVariant = theme?.onSurfaceVariant ?? "#49454f";
  const badgeText = useMemo(
    () =>
      resolveThemeColorPair(theme ?? {}, "primary", true)?.fg ?? "#ffffff",
    [theme],
  );

  // Par de cores do item ativo (tonal — container/on-container).
  const activePair = useMemo(
    () =>
      resolveThemeColorPair(
        theme ?? {},
        appearance?.background ?? "secondary",
        true,
      ),
    [theme, appearance?.background],
  );

  // Cor semântica do texto dos itens (`text.color` do web).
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
        // Fora da tela: o painel entra pela lateral indicada em `side`.
        outputRange:
          side === "left"
            ? [-panelWidth, 0]
            : [Math.min(panelWidth, screenWidth), 0],
      }),
    [progress, panelWidth, side, screenWidth],
  );

  const renderItem = (item: SideMenuItem, depth: number): React.ReactNode => {
    const hasChildren = !!item.children?.length;
    // Item ativo: id próprio OU (tem filhos e algum filho é o valor ativo).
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
    const fg = isActive && activePair ? activePair.fg : textColor;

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
            item.disabled && { opacity: 0.38 },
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

        {/* Submenu (accordion) — flyout do web removido em RN. */}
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
        {/* Backdrop: toque fecha o drawer */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar menu"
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
    backgroundColor: "rgba(0, 0, 0, 0.32)", // scrim 32% — padrão dos drawers M3.
  },
  panel: {
    flex: 1,
    maxWidth: "85%",
    paddingTop: 52,
  },
  panelLeft: {
    // Alinhado à esquerda; o slide usa translateX.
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
    borderRadius: 28, // pill M3 de navigation drawer.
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
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "600",
  },
});
