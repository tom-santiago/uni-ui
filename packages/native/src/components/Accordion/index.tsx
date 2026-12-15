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
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";
import { ChevronDownIcon } from "../../icons";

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
  /** Dimensões customizadas do container (apenas números = px em RN). */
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
  /** Estilo adicional do container. */
  style?: StyleProp<ViewStyle>;
}

/** Duração da transição de abrir/fechar (casa com os 250ms do CSS web). */
const COLLAPSE_MS = 250;

/** `DimensionProps` → estilo RN (apenas valores numéricos/px se aplicam). */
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

/** Fallbacks M3 (esquema "light") para uso fora de um ThemeProvider. */
const FALLBACK = {
  primary: "#6750a4",
  onPrimary: "#ffffff",
  outlineVariant: "#CAC4CF",
  surfaceContainer: "#F2ECF4",
  shadow: "#000000",
};

/** Cores decorativas compartilhadas entre as linhas (fixas por design). */
interface RowColors {
  /** Cor do cabeçalho resolvida (par `bg`/`fg` do token `color`). */
  headerBg: string;
  headerFg: string;
  /** Cor dos divisores (outlineVariant). */
  dividerColor: string;
  /** Fundo do item na variante `card` (surfaceContainer). */
  cardBg: string;
  /** Cor da sombra do item `card`. */
  cardShadow: string;
}

/**
 * Indicador "+/−" da variante `list` — duas barras; a vertical gira e
 * esmaece quando aberto (espelha o `ToggleIcon` do web).
 */
const ToggleIcon: React.FC<{ expanded: boolean; color: string }> = ({
  expanded,
  color,
}) => {
  // 1 = barra vertical visível a 90deg (fecha em "+"); 0 = some ("−").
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
        // Aproximação do state-layer web: sombra a ~12% de opacidade.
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
  /** Exibe divisor superior entre itens. */
  showDivider: boolean;
  /** Callback estável de toggle. */
  onToggle: (id: string) => void;
  /** Estilo adicional da linha. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Linha do accordion (cabeçalho + painel). Memoizada: só re-renderiza
 * quando as props do item mudam de fato.
 */
const AccordionItemRow: React.FC<AccordionItemRowProps> = React.memo(
  ({ item, isOpen, variant, colors, showDivider, onToggle, style }) => {
    const card = variant === "card";
    const disabled = Boolean(item.disabled);

    // Painel: renderização condicional + fade de entrada (aproximação
    // nativa da transição de altura do CSS web).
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
        color: colors.headerFg,
      };
    }, [colors.headerFg]);

    const iconColor = colors.headerFg;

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
            backgroundColor: colors.headerBg,
            opacity: disabled ? 0.38 : 1,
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
 * Accordion — lista de itens expansíveis (Material 3), espelhando o
 * Accordion web: variantes `"list"` (divisores + indicador "+/−") e
 * `"card"` (itens elevados + chevron), controle controlado/não
 * controlado de `expanded` e suporte a `allowMultiple`.
 *
 * Diferenças em relação ao web em RN:
 * - o painel usa renderização condicional + fade (a transição de altura
 *   via `grid-template-rows` e a compensação de scroll são específicas
 *   de DOM);
 * - as props `className` e de role ARIA não têm análogo direto.
 *
 * @example
 * ```tsx
 * <Accordion
 *   items={[{ id: "a", title: "Item A", content: <Text>Conteúdo</Text> }]}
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
  multiple,
  dividers = true,
  padding = "extra_small",
  style,
}: AccordionProps) {
  const theme = useThemeOptional()?.theme as object | undefined;
  const multipleEnabled = allowMultiple ?? multiple ?? false;

  // Par de cores do cabeçalho (mesma convenção do `resolveM3ColorPair`
  // do web): token base + contraste `on-*`, com fallbacks M3.
  const colors = React.useMemo<RowColors>(() => {
    const pair = theme ? resolveThemeColorPair(theme, color) : null;
    return {
      headerBg: pair?.bg ?? FALLBACK.primary,
      headerFg: pair?.fg ?? FALLBACK.onPrimary,
      dividerColor:
        (theme ? resolveThemeColor(theme, "outline-variant") : undefined) ??
        FALLBACK.outlineVariant,
      cardBg:
        (theme ? resolveThemeColor(theme, "surface-container") : undefined) ??
        FALLBACK.surfaceContainer,
      cardShadow: (theme ? resolveThemeColor(theme, "shadow") : undefined) ?? FALLBACK.shadow,
    };
  }, [theme, color]);

  // Estado interno (modo não controlado).
  const [internalExpanded, setInternalExpanded] = React.useState<string[]>([]);

  const isControlled = expanded !== undefined;
  const expandedIds = isControlled ? expanded : internalExpanded;

  // Espelha o estado atual em ref para o callback de toggle ser estável
  // (mesmo padrão do Button): as rows memoizadas dependem só dele.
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