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
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";
import { CheckIcon } from "../../icons";

/** ButtonGroup visual variants (Material 3 Segmented Buttons). */
export type ButtonGroupVariantNamesTypes = "segmented" | "outlined";

export interface ButtonGroupOption {
  /** Unique option identifier. */
  value: string;
  /** Label shown in the segment. */
  label: React.ReactNode;
  /** Disables only this option. */
  disabled?: boolean;
}

export interface ButtonGroupProps {
  /** Visual variant. Default: `"segmented"`. */
  variant?: ButtonGroupVariantNamesTypes;
  /** Custom container dimensions (numbers = px only in RN). */
  dimension?: DimensionProps;
  /** Disables the whole group. */
  disabled?: boolean;
  /** Accent color of the selected segment (default `"primary"`). */
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  /** Selected option (controlled). */
  value?: string;
  /** Options list (minimum 2). */
  options: ButtonGroupOption[];
  /** Called when the selection changes. */
  onChange?: (value: string) => void;
  /** Number of segments shown (default: all). */
  visibleCount?: number;
  /** Shows the checkmark on the selected segment (default `false`). */
  showIcon?: boolean;
  /** Accessible group label. */
  label?: string;
  /** Extra container style. */
  style?: StyleProp<ViewStyle>;
}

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
  onSurface: LIGHT.onSurface,
  outline: LIGHT.outline,
  outlineVariant: LIGHT.outlineVariant,
  surfaceContainer: LIGHT.surfaceContainer,
  primaryContainer: LIGHT.primaryContainer,
  onPrimaryContainer: LIGHT.onPrimaryContainer,
};

/** Segment frame thickness (same as outlined TextField, 2dp). */
const BORDER_WIDTH = 2;

/** Resolved theme colors for the group. */
interface GroupColors {
  /** Base accent color (direct `color` token). */
  accent: string;
  /** Selected segment background color (segmented: tonal pair). */
  selectedBg: string;
  /** Selected segment text color (segmented: tonal pair). */
  selectedFg: string;
  /** Segment outline color (segmented). */
  outlineVariant: string;
  /** Faded bottom rail (outlined): outline at 60%. */
  railColor: string;
  /** Shared segment background (outlined: surfaceContainer). */
  outlinedBg: string;
  /** Unselected text color (onSurface). */
  onSurface: string;
}

interface ButtonGroupItemProps {
  option: ButtonGroupOption;
  /** Position in the group (used for outer corners and overlap). */
  index: number;
  total: number;
  selected: boolean;
  disabled: boolean;
  showCheck: boolean;
  variant: ButtonGroupVariantNamesTypes;
  colors: GroupColors;
  /** Container radius (first/last option corners follow it). */
  radius: number;
  /** The previous item is selected (left divider becomes accent). */
  prevSelected: boolean;
  onSelect: (value: string) => void;
}

/**
 * Individual segment. Memoized: only re-renders if its own state
 * changes. Web draws its own `<button>` — here it is replicated with
 * `Pressable` + theme tokens (the lib's Button has no divisors/corners).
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
          borderColor: disabled
            ? FALLBACK.outlineVariant
            : selected
              ? colors.accent
              : prevSelected
                ? colors.accent
                : colors.outlineVariant,
          // Neighbors overlap so divisors do not double the thickness.
          ...(index > 0 && { marginStart: -BORDER_WIDTH }),
          // Outer corners follow the container radius.
          borderTopLeftRadius: first ? radius : 0,
          borderBottomLeftRadius: first ? radius : 0,
          borderTopRightRadius: last ? radius : 0,
          borderBottomRightRadius: last ? radius : 0,
          backgroundColor: selected ? colors.selectedBg : "transparent",
        };
      }
      // outlined: shared bottom rail; selection thickens/highlights it.
      return {
        flex: 1,
        borderBottomWidth: selected ? 4 : BORDER_WIDTH,
        // Disabled: underline follows the web outline-variant pattern.
        borderBottomColor: disabled
          ? FALLBACK.outlineVariant
          : selected
            ? colors.accent
            : colors.railColor,
      };
    }, [segmented, index, total, selected, prevSelected, colors, radius, disabled]);

    const textStyle = React.useMemo<StyleProp<TextStyle>>(() => {
      const type = TYPE_SCALE["label-large"];
      return {
        fontSize: type.fontSize,
        lineHeight: type.lineHeight,
        letterSpacing: type.letterSpacing,
        fontWeight: (selected && !segmented ? 600 : type.fontWeight) as TextStyle["fontWeight"],
        // Disabled text uses outline (mirrors web disabled rules).
        color: disabled
          ? FALLBACK.outline
          : selected && segmented
            ? colors.selectedFg
            : colors.onSurface,
      };
    }, [selected, segmented, colors.selectedFg, colors.onSurface, disabled]);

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
            opacity: pressed && !disabled ? 0.85 : 1,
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
 * ButtonGroup — segmented buttons (Material 3), mirroring web
 * ButtonGroup: `"segmented"` (per-segment frame + tonal highlight) and
 * `"outlined"` (bottom rail with underline on selection) variants,
 * `visibleCount`, `showIcon` support and `value`/`onChange` control.
 *
 * Differences vs web in RN:
 * - web is controlled only (`value` + `onChange`, no internal state) —
 *   kept identical;
 * - keyboard navigation (roving tabindex) does not exist on touch;
 * - the `className` prop has no direct analogue.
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

  // The visible count is declared by the user (`visibleCount`).
  const visibleOptions = React.useMemo(() => {
    if (typeof visibleCount === "number" && visibleCount > 0) {
      return options.slice(0, visibleCount);
    }
    return options;
  }, [options, visibleCount]);

  const colors = React.useMemo<GroupColors>(() => {
    const get = (token: string): string | undefined =>
      theme ? resolveThemeColor(theme, token) : undefined;
    // segmented → tonal pair (e.g. primary-container), identical to web.
    const pair = theme ? resolveThemeColorPair(theme, color, segmented) : null;
    const accent = get(color) ?? FALLBACK.primary;
    const outline = get("outline") ?? FALLBACK.primary;
    return {
      accent,
      selectedBg: pair?.bg ?? (segmented ? FALLBACK.primaryContainer : accent),
      selectedFg: pair?.fg ?? (segmented ? FALLBACK.onPrimaryContainer : FALLBACK.onSurface),
      outlineVariant: get("outline-variant") ?? FALLBACK.outlineVariant,
      // Faded rail (60%) — hex alpha "99" ≈ 60%.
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
      // Each segment draws its own frame; the container only clips.
      return { overflow: "hidden", borderRadius: radius };
    }
    // Outlined: shared background, bottom corners zeroed (the rail is straight).
    return {
      overflow: "hidden",
      borderRadius: radius,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      backgroundColor: colors.outlinedBg,
    };
  }, [segmented, padding, colors.outlinedBg]);

  // Checkmark: never in the outlined variant (web hides it via CSS).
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