import React from "react";
import {
  Pressable,
  Text as RNText,
  View as RNView,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import {
  SHAPE_RADII,
  TYPE_SCALE,
  type ColorNamesTypes,
  type DimensionProps,
  type PaddingSizeNamesTypes,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";
import { CheckIcon } from "../../icons";

/** Variantes visuais do ButtonGroup (Material 3 Segmented Buttons). */
export type ButtonGroupVariantNamesTypes = "segmented" | "outlined";

export interface ButtonGroupOption {
  /** Identificador único da opção. */
  value: string;
  /** Rótulo exibido no segmento. */
  label: React.ReactNode;
  /** Desabilita apenas esta opção. */
  disabled?: boolean;
}

export interface ButtonGroupProps {
  /** Variante visual. Padrão: `"segmented"`. */
  variant?: ButtonGroupVariantNamesTypes;
  /** Dimensões customizadas do container (apenas números = px em RN). */
  dimension?: DimensionProps;
  /** Desabilita o grupo inteiro. */
  disabled?: boolean;
  /** Cor de destaque do segmento selecionado (padrão `"primary"`). */
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  /** Opção selecionada (controlado). */
  value?: string;
  /** Lista de opções (mínimo 2). */
  options: ButtonGroupOption[];
  /** Chamado quando a seleção muda. */
  onChange?: (value: string) => void;
  /** Quantidade de segmentos exibidos (padrão: todos). */
  visibleCount?: number;
  /** Exibe o checkmark no segmento selecionado (padrão `false`). */
  showIcon?: boolean;
  /** Rótulo acessível do grupo. */
  label?: string;
  /** Estilo adicional do container. */
  style?: StyleProp<ViewStyle>;
}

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
  primary: "#65558F",
  onSurface: "#1D1B20",
  outlineVariant: "#CAC4CF",
  surfaceContainer: "#F2ECF4",
  primaryContainer: "#E9DDFF",
  onPrimaryContainer: "#4D3D75",
};

/** Espessura da moldura dos segmentos (mesma do TextField outlined, 2dp). */
const BORDER_WIDTH = 2;

/** Cores temáticas resolvidas para o grupo. */
interface GroupColors {
  /** Cor base de destaque (token `color` direto). */
  accent: string;
  /** Cor de fundo do segmento selecionado (segmented: par tonal). */
  selectedBg: string;
  /** Cor do texto do segmento selecionado (segmented: par tonal). */
  selectedFg: string;
  /** Cor do contorno dos segmentos (segmented). */
  outlineVariant: string;
  /** Trilho inferior esmaecido (outlined): outline a 60%. */
  railColor: string;
  /** Fundo comum dos segmentos (outlined: surfaceContainer). */
  outlinedBg: string;
  /** Cor do texto não selecionado (onSurface). */
  onSurface: string;
}

interface ButtonGroupItemProps {
  option: ButtonGroupOption;
  /** Posição no grupo (usada para cantos externos e sobreposição). */
  index: number;
  total: number;
  selected: boolean;
  disabled: boolean;
  showCheck: boolean;
  variant: ButtonGroupVariantNamesTypes;
  colors: GroupColors;
  /** Raio do container (cantos da primeira/última opção acompanham). */
  radius: number;
  /** O item anterior está selecionado (divisor esquerdo vira destaque). */
  prevSelected: boolean;
  onSelect: (value: string) => void;
}

/**
 * Segmento individual. Memoizado: só re-renderiza se o próprio estado
 * mudar. O web desenha seu próprio `<button>` — aqui é replicado com
 * `Pressable` + tokens do tema (o Button da lib não traz divisores/cantos).
 */
const ButtonGroupItem: React.FC<ButtonGroupItemProps> = React.memo(
  ({
    option,
    index,
    total,
    selected,
    disabled,
    showCheck,
    variant,
    colors,
    radius,
    prevSelected,
    onSelect,
  }) => {
    const segmented = variant === "segmented";

    const containerStyle = React.useMemo<ViewStyle>(() => {
      if (segmented) {
        const first = index === 0;
        const last = index === total - 1;
        return {
          flex: 1,
          borderWidth: selected ? BORDER_WIDTH * 2 : BORDER_WIDTH,
          borderColor: selected
            ? colors.accent
            : prevSelected
              ? colors.accent
              : colors.outlineVariant,
          // Vizinhos se sobrepõem para os divisores não duplicarem espessura.
          ...(index > 0 && { marginStart: -BORDER_WIDTH }),
          // Cantos externos acompanham o raio do container.
          borderTopLeftRadius: first ? radius : 0,
          borderBottomLeftRadius: first ? radius : 0,
          borderTopRightRadius: last ? radius : 0,
          borderBottomRightRadius: last ? radius : 0,
          backgroundColor: selected ? colors.selectedBg : "transparent",
        };
      }
      // outlined: trilho inferior compartilhado; seleção engrossa/destaca.
      return {
        flex: 1,
        borderBottomWidth: selected ? 4 : BORDER_WIDTH,
        borderBottomColor: selected ? colors.accent : colors.railColor,
      };
    }, [segmented, index, total, selected, prevSelected, colors, radius]);

    const textStyle = React.useMemo<StyleProp<TextStyle>>(() => {
      const type = TYPE_SCALE["label-large"];
      return {
        fontSize: type.fontSize,
        lineHeight: type.lineHeight,
        letterSpacing: type.letterSpacing,
        fontWeight: (selected && !segmented ? 600 : type.fontWeight) as TextStyle["fontWeight"],
        color: selected && segmented ? colors.selectedFg : colors.onSurface,
      };
    }, [selected, segmented, colors.selectedFg, colors.onSurface]);

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected, disabled }}
        disabled={disabled}
        onPress={() => onSelect(option.value)}
        style={({ pressed }) => [
          {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingHorizontal: 12,
            minHeight: 40 - BORDER_WIDTH * 2,
            opacity: disabled ? 0.38 : pressed ? 0.85 : 1,
          },
          containerStyle,
        ]}
      >
        {showCheck && selected && (
          <CheckIcon size={18} strokeWidth={2.5} color={colors.selectedFg} />
        )}
        <RNText style={textStyle} numberOfLines={1}>
          {option.label}
        </RNText>
      </Pressable>
    );
  },
);
ButtonGroupItem.displayName = "ButtonGroupItem";

/**
 * ButtonGroup — botões segmentados (Material 3), espelhando o ButtonGroup
 * web: variantes `"segmented"` (moldura por segmento + destaque tonal) e
 * `"outlined"` (trilho inferior com underline na seleção), suporte a
 * `visibleCount`, `showIcon` e controle por `value`/`onChange`.
 *
 * Diferenças em relação ao web em RN:
 * - o web só é controlado (`value` + `onChange`, sem estado interno) —
 *   mantido idêntico;
 * - navegação por teclado (roving tabindex) não existe em toque;
 * - a prop `className` não tem análogo direto.
 *
 * @example
 * ```tsx
 * <ButtonGroup
 *   options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]}
 *   value={v}
 *   onChange={setV}
 * />
 * ```
 */
export const ButtonGroup = React.memo(function ButtonGroup({
  options,
  value,
  onChange,
  variant = "segmented",
  visibleCount,
  disabled = false,
  showIcon = false,
  color = "primary",
  label,
  padding = "extra_small",
  dimension,
  style,
}: ButtonGroupProps) {
  const theme = useThemeOptional()?.theme as object | undefined;
  const segmented = variant === "segmented";

  // A quantidade exibida é declarada pelo usuário (`visibleCount`).
  const visibleOptions = React.useMemo(() => {
    if (typeof visibleCount === "number" && visibleCount > 0) {
      return options.slice(0, visibleCount);
    }
    return options;
  }, [options, visibleCount]);

  const colors = React.useMemo<GroupColors>(() => {
    const get = (token: string): string | undefined =>
      theme ? resolveThemeColor(theme, token) : undefined;
    // segmented → par tonal (ex.: primary-container), idêntico ao web.
    const pair = theme ? resolveThemeColorPair(theme, color, segmented) : null;
    const accent = get(color) ?? FALLBACK.primary;
    const outline = get("outline") ?? FALLBACK.primary;
    return {
      accent,
      selectedBg: pair?.bg ?? (segmented ? FALLBACK.primaryContainer : accent),
      selectedFg: pair?.fg ?? (segmented ? FALLBACK.onPrimaryContainer : FALLBACK.onSurface),
      outlineVariant: get("outline-variant") ?? FALLBACK.outlineVariant,
      // Trilho esmaecido (60%) — alpha hex "99" ≈ 60%.
      railColor: `${outline}99`,
      outlinedBg: get("surface-container") ?? FALLBACK.surfaceContainer,
      onSurface: get("on-surface") ?? FALLBACK.onSurface,
    };
  }, [theme, color, segmented]);

  const selectOption = React.useCallback(
    (optionValue: string) => {
      const option = visibleOptions.find((o) => o.value === optionValue);
      if (!option || disabled || option.disabled) return;
      onChange?.(optionValue);
    },
    [visibleOptions, disabled, onChange],
  );

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(() => {
    const radius = SHAPE_RADII[padding];
    if (segmented) {
      // Cada segmento desenha a própria moldura; o container só recorta.
      return { overflow: "hidden", borderRadius: radius };
    }
    // Outlined: fundo comum, cantos inferiores zerados (o trilho é reto).
    return {
      overflow: "hidden",
      borderRadius: radius,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      backgroundColor: colors.outlinedBg,
    };
  }, [segmented, padding, colors.outlinedBg]);

  // Checkmark: nunca na variante outlined (o web esconde via CSS).
  const showCheck = showIcon && segmented;

  return (
    <RNView
      accessibilityLabel={label}
      style={[{ flexDirection: "row", alignItems: "stretch" }, containerStyle, resolveDimension(dimension), style]}
    >
      {visibleOptions.map((option, index) => (
        <ButtonGroupItem
          key={option.value}
          option={option}
          index={index}
          total={visibleOptions.length}
          selected={option.value === value}
          disabled={disabled || Boolean(option.disabled)}
          showCheck={showCheck}
          variant={variant}
          colors={colors}
          radius={SHAPE_RADII[padding]}
          prevSelected={index > 0 && visibleOptions[index - 1].value === value}
          onSelect={selectOption}
        />
      ))}
    </RNView>
  );
});