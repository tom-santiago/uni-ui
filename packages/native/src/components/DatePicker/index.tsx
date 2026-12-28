import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  Text as RNText,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import {
  getNativeShadowStyle,
  SHAPE_FULL_RADIUS,
  type ColorNamesTypes,
  type DimensionProps,
  type ElevationLevel,
  type ShadowProps,
  type SizesNamesTypes,
} from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";

import { Button } from "../Button";
import {
  ArrowDropDownIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "../../icons";
import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor } from "../../theme/themeColors";

/** Variantes do seletor: overlay centralizado (`modal`) ou painel inline (`docked`). */
export type DatePickerVariant = "modal" | "docked";

export interface DatePickerAppearance {
  size?: SizesNamesTypes;
  background?: ColorNamesTypes;
  variant?: DatePickerVariant;
}

export interface DatePickerProps {
  /** Selected date (controlled). */
  value?: Date | string;
  /** Called when the selection is confirmed (OK button). */
  onChange?: (date: Date) => void;
  /** Controls the picker's open state. */
  open?: boolean;
  /** Called when the picker closes (without confirming). */
  onClose?: () => void;
  /** Accessible label for the picker. */
  label?: string;
  /** Disables the picker. */
  disabled?: boolean;
  /** Minimum selectable date. */
  min?: Date | string;
  /** Maximum selectable date. */
  max?: Date | string;
  /**
   * Component appearance. In RN `size` and `background` are accepted for
   * parity with web, but have no visual effect (the panel always uses the
   * theme's M3 tokens, like the web CSS).
   */
  appearance?: DatePickerAppearance;
  /** Text appearance (color, weight and size). */
  text?: TextAppearanceProps;
  /** Custom panel border. */
  border?: BorderAppearanceProps;
  /**
   * Panel shadow. In RN: `"none"`/`{ theme: "none" }` removes the shadow;
   * `"sm" | "md" | "lg"` map to elevations 1/2/3; manual fields
   * (offset/blur/opacity) become iOS shadows + elevation on Android.
   * Arbitrary CSS strings (e.g. `"var(--shadow-5)"`) are ignored;
   * `inset` has no RN equivalent.
   */
  shadow?: ShadowProps | string;
  /** Panel dimensions (numbers only = px in RN). */
  dimension?: DimensionProps;
  /** Additional panel style. */
  style?: StyleProp<ViewStyle>;
  // Note: web's `className` was removed — there are no CSS classes in RN. The
  // web's Esc/scrim closing becomes `onRequestClose` + scrim tap.
}

// Fixed English names (web hardcodes them too — no Intl dependency).
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// M3 fallbacks ("light" scheme) for use outside a ThemeProvider.
const FALLBACK = {
  primary: LIGHT.primary,
  onPrimary: LIGHT.onPrimary,
  primaryContainer: LIGHT.primaryContainer,
  onPrimaryContainer: LIGHT.onPrimaryContainer,
  surfaceContainerHigh: LIGHT.surfaceContainerHigh,
  surfaceContainerHighest: LIGHT.surfaceContainerHighest,
  onSurface: LIGHT.onSurface,
  onSurfaceVariant: LIGHT.onSurfaceVariant,
  outline: LIGHT.outline,
  scrim: LIGHT.scrim,
  shadow: LIGHT.shadow,
};

function parseDate(value?: Date | string): Date | null {
  if (!value) return null;
  const date =
    typeof value === "string" ? new Date(value) : new Date(value.getTime());
  return Number.isNaN(date.getTime()) ? null : date;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBeforeDay(a: Date, b: Date): boolean {
  const aDay = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const bDay = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return aDay < bDay;
}

function isAfterDay(a: Date, b: Date): boolean {
  const aDay = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const bDay = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return aDay > bDay;
}

/**
 * Formats as `DD/MM/YYYY` — Hermes/RN does not guarantee full Intl,
 * so the mapping is fixed.
 */
function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

interface DayCell {
  date: Date;
  inMonth: boolean;
}

function buildMonthGrid(year: number, month: number): DayCell[] {
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay(); // 0 = Sunday
  const cells: DayCell[] = [];

  for (let i = 0; i < 42; i++) {
    const day = new Date(year, month, 1 - startOffset + i);
    cells.push({
      date: day,
      inMonth: day.getMonth() === month,
    });
  }

  return cells;
}

/** Panel shadow: maps the `shadow` prop to a native ViewStyle. */
function resolvePanelShadow(
  shadow: ShadowProps | string | undefined | null,
  level: ElevationLevel,
  shadowColor: string,
): ViewStyle {
  if (shadow == null) return getNativeShadowStyle(level, shadowColor);

  const named =
    typeof shadow === "string" ? shadow.trim().toLowerCase() : undefined;
  const themeName =
    typeof shadow === "object" ? shadow.theme : undefined;

  if (named === "none" || themeName === "none") return {};

  // Web names ("sm" | "md" | "lg") → equivalent M3 elevations.
  const ELEVATION_BY_NAME: Record<string, ElevationLevel> = {
    sm: 1,
    md: 2,
    lg: 3,
  };
  const byName =
    (named !== undefined ? ELEVATION_BY_NAME[named] : undefined) ??
    (themeName !== undefined ? ELEVATION_BY_NAME[themeName] : undefined);
  if (byName !== undefined) return getNativeShadowStyle(byName, shadowColor);

  if (typeof shadow === "string") {
    // CSS strings (var(...), numbers) do not apply in RN.
    return getNativeShadowStyle(level, shadowColor);
  }
  if (themeName !== undefined) {
    return getNativeShadowStyle(level, shadowColor);
  }

  // Manual fields: iOS shadows + elevation for Android.
  const base = getNativeShadowStyle(level, shadowColor);
  return {
    ...base,
    shadowColor,
    shadowOpacity: shadow.opacity ?? 0.16,
    shadowRadius: (shadow.blur ?? 8) / 2,
    // `inset` has no RN equivalent.
    shadowOffset: {
      width: shadow.position?.horizontal ?? 0,
      height: shadow.position?.vertical ?? 0,
    },
  };
}

/** Text color from `TextAppearanceProps.color` (parity with web). */
function resolveTextColor(
  theme: object,
  color: TextAppearanceProps["color"],
  fallback: string,
): string {
  if (!color) return fallback;
  if (color === "disabled") {
    return resolveThemeColor(theme, "on-surface-variant") ?? FALLBACK.onSurface;
  }
  return resolveThemeColor(theme, color) ?? fallback;
}

const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  open = false,
  onClose,
  label,
  disabled = false,
  min,
  max,
  appearance,
  text,
  border,
  shadow,
  dimension,
  style,
}) => {
  const { variant = "modal" } = appearance ?? {};
  const theme = useThemeOptional() ?? {};

  // Numeric `DimensionProps` becomes the panel's width/max width.
  const panelDimension: ViewStyle = useMemo(() => {
    const px = (v: number | string | undefined): number | undefined =>
      typeof v === "number" ? v : undefined;
    const width = px(dimension?.width);
    return {
      ...(width !== undefined && { width, maxWidth: width }),
      ...(px(dimension?.minWidth) !== undefined && {
        minWidth: px(dimension?.minWidth),
      }),
      ...(px(dimension?.maxWidth) !== undefined && {
        maxWidth: px(dimension?.maxWidth),
      }),
      ...(px(dimension?.height) !== undefined && {
        height: px(dimension?.height),
      }),
      ...(px(dimension?.minHeight) !== undefined && {
        minHeight: px(dimension?.minHeight),
      }),
    };
  }, [dimension]);

  const colors = useMemo(
    () => ({
      panel:
        resolveThemeColor(theme, "surface-container-high") ??
        FALLBACK.surfaceContainerHigh,
      onSurface: resolveThemeColor(theme, "on-surface") ?? FALLBACK.onSurface,
      onSurfaceVariant:
        resolveThemeColor(theme, "on-surface-variant") ??
        FALLBACK.onSurfaceVariant,
      primary: resolveThemeColor(theme, "primary") ?? FALLBACK.primary,
      onPrimary: resolveThemeColor(theme, "on-primary") ?? FALLBACK.onPrimary,
      primaryContainer:
        resolveThemeColor(theme, "primary-container") ??
        FALLBACK.primaryContainer,
      surfaceContainerHighest:
        resolveThemeColor(theme, "surface-container-highest") ??
        FALLBACK.surfaceContainerHighest,
      outline: resolveThemeColor(theme, "outline") ?? FALLBACK.outline,
      shadowColor: resolveThemeColor(theme, "shadow") ?? FALLBACK.shadow,
    }),
    [theme],
  );

  const textColor = resolveTextColor(theme, text?.color, colors.onSurface);

  const [viewDate, setViewDate] = useState<Date>(() => new Date());
  const [selected, setSelected] = useState<Date | null>(null);
  const [view, setView] = useState<"calendar" | "months" | "years">("calendar");
  // Offset in 12-year pages relative to the calendar view.
  const [yearPageOffset, setYearPageOffset] = useState(0);

  const minDate = useMemo(() => parseDate(min), [min]);
  const maxDate = useMemo(() => parseDate(max), [max]);

  // Syncs internal state when the picker opens.
  useEffect(() => {
    if (open) {
      const initial = parseDate(value) ?? new Date();
      setSelected(parseDate(value));
      setViewDate(new Date(initial.getFullYear(), initial.getMonth(), 1));
      setView("calendar");
      setYearPageOffset(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const grid = useMemo(
    () => buildMonthGrid(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate],
  );

  const today = useMemo(() => new Date(), []);

  const yearRange = useMemo(() => {
    // Page centered on the calendar view's year, paginable in blocks of 12.
    const current = viewDate.getFullYear() + yearPageOffset;
    const start = current - (current % 12);
    return {
      start,
      end: start + 11,
      canPrev: start > 0,
      // Allows navigating up to ~90 years into the future.
      canNext: start + 12 < today.getFullYear() + 90,
    };
  }, [viewDate, yearPageOffset, today]);

  const years = useMemo(
    () => Array.from({ length: 12 }, (_, i) => yearRange.start + i),
    [yearRange],
  );

  const prevMonthDate = useMemo(
    () => new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1),
    [viewDate],
  );
  const nextMonthDate = useMemo(
    () => new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1),
    [viewDate],
  );
  const isPrevMonthDisabled =
    minDate !== null && isBeforeDay(prevMonthDate, minDate);
  const isNextMonthDisabled =
    maxDate !== null && isAfterDay(nextMonthDate, maxDate);

  const isDayDisabled = useCallback(
    (date: Date) => {
      if (minDate && isBeforeDay(date, minDate)) return true;
      if (maxDate && isAfterDay(date, maxDate)) return true;
      return false;
    },
    [minDate, maxDate],
  );

  const goPrevMonth = useCallback(() => {
    setYearPageOffset(0);
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }, []);

  const goNextMonth = useCallback(() => {
    setYearPageOffset(0);
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }, []);

  const goPrevYears = useCallback(() => setYearPageOffset((o) => o - 12), []);
  const goNextYears = useCallback(() => setYearPageOffset((o) => o + 12), []);

  const selectYear = useCallback((year: number) => {
    setViewDate((prev) => new Date(year, prev.getMonth(), 1));
    setYearPageOffset(0);
    setView("calendar");
  }, []);

  const selectMonth = useCallback((month: number) => {
    // Keeps the navigation year fixed: the chosen month applies to the
    // year the user is visiting (viewDate).
    setViewDate((prev) => new Date(prev.getFullYear(), month, 1));
    setView("calendar");
  }, []);

  const handleConfirm = useCallback(() => {
    if (selected) onChange?.(selected);
    onClose?.();
  }, [selected, onChange, onClose]);

  const handleCancel = useCallback(() => {
    onClose?.();
  }, [onClose]);

  // ── Estado desabilitado (placeholder) ─────────────────────────
  if (disabled) {
    const parsed = parseDate(value);
    return (
      <View
        accessibilityState={{ disabled: true }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderRadius: 8,
          // Disabled: use the surface-container-highest token, matching the
          // library's disabled design.
          backgroundColor: colors.surfaceContainerHighest,
        }}
      >
        <CalendarIcon size={16} color={colors.outline} />
        <RNText style={{ fontSize: 15, color: colors.outline }}>
          {parsed ? formatDate(parsed) : "Select a date"}
        </RNText>
      </View>
    );
  }

  // ── Calendar toolbar (year + month navigation) ────────────────
  const calendarToolbar = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingTop: 20,
        paddingRight: 16,
        paddingLeft: 28,
      }}
    >
      <Pressable
        onPress={() => {
          setYearPageOffset(0);
          setView("years");
        }}
        accessibilityRole="button"
        accessibilityLabel={`Choose year, ${viewDate.getFullYear()}`}
        hitSlop={4}
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 24,
        }}
      >
        <RNText style={{ fontSize: 16, fontWeight: "500", color: textColor }}>
          {viewDate.getFullYear()}
        </RNText>
        <ArrowDropDownIcon size={18} color={textColor} />
      </Pressable>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <Pressable
          onPress={goPrevMonth}
          disabled={isPrevMonthDisabled}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          accessibilityState={{ disabled: isPrevMonthDisabled }}
          hitSlop={4}
          style={{
            width: 40,
            height: 40,
            borderRadius: SHAPE_FULL_RADIUS,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ChevronLeftIcon
            size={18}
            color={isPrevMonthDisabled ? colors.outline : colors.onSurfaceVariant}
          />
        </Pressable>
        <Pressable
          onPress={() => setView("months")}
          accessibilityRole="button"
          accessibilityLabel={`Choose month, ${MONTHS[viewDate.getMonth()]}`}
          hitSlop={4}
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 24,
          }}
        >
          <RNText style={{ fontSize: 16, fontWeight: "500", color: textColor }}>
            {MONTHS[viewDate.getMonth()]}
          </RNText>
          <ArrowDropDownIcon size={18} color={textColor} />
        </Pressable>
        <Pressable
          onPress={goNextMonth}
          disabled={isNextMonthDisabled}
          accessibilityRole="button"
          accessibilityLabel="Next month"
          accessibilityState={{ disabled: isNextMonthDisabled }}
          hitSlop={4}
          style={{
            width: 40,
            height: 40,
            borderRadius: SHAPE_FULL_RADIUS,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ChevronRightIcon
            size={18}
            color={isNextMonthDisabled ? colors.outline : colors.onSurfaceVariant}
          />
        </Pressable>
      </View>
    </View>
  );

  // ── Content per current view ──────────────────────────────────
  let content: React.ReactNode;
  if (view === "calendar") {
    content = (
      <>
        {calendarToolbar}
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ flexDirection: "row", paddingTop: 16, paddingHorizontal: 16 }}
        >
          {WEEKDAYS.map((day) => (
            <View key={day} style={{ flex: 1, alignItems: "center" }}>
              <RNText
                style={{
                  fontSize: 12,
                  fontWeight: "500",
                  color: colors.onSurfaceVariant,
                }}
              >
                {day}
              </RNText>
            </View>
          ))}
        </View>
        <View
          accessibilityRole="grid"
          accessibilityLabel={label ?? "Calendar"}
          style={{ paddingHorizontal: 16, paddingVertical: 8 }}
        >
          {Array.from({ length: 6 }, (_, row) => (
            <View key={row} style={{ flexDirection: "row" }}>
              {grid.slice(row * 7, row * 7 + 7).map((cell) => {
                const isSelected =
                  selected !== null && isSameDay(cell.date, selected);
                const isToday = isSameDay(cell.date, today);
                const dayDisabled = isDayDisabled(cell.date);
                const weekday = cell.date.getDay();
                const isWeekend = weekday === 0 || weekday === 6;

                // Precedence (same as web): selected > today > weekend.
                let cellBg = "transparent";
                let cellColor = textColor;
                let cellWeight: "400" | "500" = "400";
                if (isWeekend && cell.inMonth) {
                  cellBg = colors.primaryContainer;
                  cellColor =
                    resolveThemeColor(theme, "on-primary-container") ??
                    FALLBACK.onPrimaryContainer;
                }
                if (isToday) {
                  cellColor = isSelected ? colors.onPrimary : colors.primary;
                  cellWeight = "500";
                }
                if (isSelected) {
                  cellBg = colors.primary;
                  cellColor = colors.onPrimary;
                  cellWeight = "500";
                }

                return (
                  <Pressable
                    key={cell.date.getTime()}
                    onPress={() => setSelected(cell.date)}
                    disabled={dayDisabled}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: isSelected,
                      disabled: dayDisabled,
                    }}
                    accessibilityLabel={formatDate(cell.date)}
                    style={{
                      flex: 1,
                      aspectRatio: 1,
                      margin: 2,
                      borderRadius: SHAPE_FULL_RADIUS,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: cellBg,
                      ...(isToday &&
                        !isSelected && {
                          borderWidth: 1,
                          borderColor: colors.primary,
                        }),
                      // Disabled day: use the surface-container-highest token,
                      // matching the library's disabled design.
                      ...(dayDisabled && {
                        backgroundColor: colors.surfaceContainerHighest,
                      }),
                    }}
                  >
                    <RNText
                      style={{
                        fontSize: text?.size ?? 14,
                        fontWeight: text?.weight ?? cellWeight,
                        color: dayDisabled
                          ? colors.outline
                          : cell.inMonth
                            ? cellColor
                            : colors.onSurface,
                        opacity: cell.inMonth ? undefined : 0.38,
                      }}
                    >
                      {cell.date.getDate()}
                    </RNText>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </>
    );
  } else if (view === "years") {
    content = (
      <>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 24,
            paddingTop: 20,
          }}
        >
          {/* Stripes grow left to right: chevron_left moves to the older stripe. */}
          <Pressable
            onPress={goPrevYears}
            disabled={!yearRange.canPrev}
            accessibilityRole="button"
            accessibilityLabel="Previous year range"
            accessibilityState={{ disabled: !yearRange.canPrev }}
            hitSlop={4}
            style={{
              width: 40,
              height: 40,
              borderRadius: SHAPE_FULL_RADIUS,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronLeftIcon
              size={18}
              color={yearRange.canPrev ? colors.onSurfaceVariant : colors.outline}
            />
          </Pressable>
          <RNText
            style={{
              fontSize: 14,
              fontWeight: "500",
              color: colors.onSurfaceVariant,
            }}
          >
            {yearRange.start} – {yearRange.end}
          </RNText>
          <Pressable
            onPress={goNextYears}
            disabled={!yearRange.canNext}
            accessibilityRole="button"
            accessibilityLabel="Next year range"
            accessibilityState={{ disabled: !yearRange.canNext }}
            hitSlop={4}
            style={{
              width: 40,
              height: 40,
              borderRadius: SHAPE_FULL_RADIUS,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ChevronRightIcon
              size={18}
              color={yearRange.canNext ? colors.onSurfaceVariant : colors.outline}
            />
          </Pressable>
        </View>
        <View
          accessibilityRole="listbox"
          accessibilityLabel="Years"
          style={{ paddingHorizontal: 16, paddingVertical: 8 }}
        >
          {Array.from({ length: 4 }, (_, row) => (
            <View key={row} style={{ flexDirection: "row" }}>
              {years.slice(row * 3, row * 3 + 3).map((year) => {
                const isSelectedYear =
                  selected !== null && selected.getFullYear() === year;
                const isCurrentYear = year === today.getFullYear();
                return (
                  <Pressable
                    key={year}
                    onPress={() => selectYear(year)}
                    accessibilityRole="option"
                    accessibilityState={{ selected: isSelectedYear }}
                    style={{
                      flex: 1,
                      height: 56,
                      margin: 4,
                      borderRadius: 28,
                      alignItems: "center",
                      justifyContent: "center",
                      ...(isSelectedYear && { backgroundColor: colors.primary }),
                      ...(isCurrentYear &&
                        !isSelectedYear && {
                          borderWidth: 1,
                          borderColor: colors.primary,
                        }),
                    }}
                  >
                    <RNText
                      style={{
                        fontSize: 16,
                        fontWeight:
                          isSelectedYear || isCurrentYear ? "500" : "400",
                        color: isSelectedYear
                          ? colors.onPrimary
                          : isCurrentYear
                            ? colors.primary
                            : textColor,
                      }}
                    >
                      {year}
                    </RNText>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </>
    );
  } else {
    content = (
      <View
        accessibilityRole="listbox"
        accessibilityLabel="Months"
        style={{ paddingHorizontal: 16, paddingVertical: 8 }}
      >
        {Array.from({ length: 4 }, (_, row) => (
          <View key={row} style={{ flexDirection: "row" }}>
            {MONTHS.slice(row * 3, row * 3 + 3).map((month, i) => {
              const index = row * 3 + i;
              const isCurrentMonth =
                index === today.getMonth() &&
                viewDate.getFullYear() === today.getFullYear();
              const isSelectedMonth =
                selected !== null &&
                selected.getMonth() === index &&
                selected.getFullYear() === viewDate.getFullYear();
              return (
                <Pressable
                  key={month}
                  onPress={() => selectMonth(index)}
                  accessibilityRole="option"
                  accessibilityState={{ selected: isSelectedMonth }}
                  style={{
                    flex: 1,
                    height: 56,
                    margin: 4,
                    borderRadius: 28,
                    alignItems: "center",
                    justifyContent: "center",
                    ...(isSelectedMonth && { backgroundColor: colors.primary }),
                  }}
                >
                  <RNText
                    style={{
                      fontSize: 16,
                      fontWeight: isSelectedMonth ? "500" : "400",
                      color: isSelectedMonth ? colors.onPrimary : textColor,
                    }}
                  >
                    {month}
                  </RNText>
                  {isCurrentMonth && !isSelectedMonth && (
                    <View
                      style={{
                        position: "absolute",
                        bottom: 8,
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: colors.primary,
                      }}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    );
  }

  // ── Panel (content + actions) ─────────────────────────────────
  const panelStyle: ViewStyle = {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
    backgroundColor: colors.panel,
    borderRadius: 28,
    overflow: "hidden",
    ...resolvePanelShadow(
      shadow,
      variant === "modal" ? 2 : 1,
      colors.shadowColor,
    ),
    ...panelDimension,
    ...(border?.width != null &&
      border.width > 0 && {
        borderWidth: border.width,
        borderColor:
          resolveThemeColor(
            theme,
            // Web "notFocus" ≈ neutral tone; in RN we use outline.
            border.color === "notFocus" ? "outline" : (border.color ?? "primary"),
          ) ?? colors.primary,
        // RN only supports solid/dotted/dashed.
        borderStyle:
          border.style === "dotted" || border.style === "dashed"
            ? border.style
            : "solid",
      }),
  };

  const panel = (
    <View
      {...(variant === "modal"
        ? {
            accessibilityRole: "dialog" as const,
            accessibilityViewIsModal: true,
          }
        : {})}
      accessibilityLabel={label ?? "Date picker"}
      style={[panelStyle, style]}
    >
      {content}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 8,
          paddingHorizontal: 24,
          paddingTop: 8,
          paddingBottom: 24,
        }}
      >
        <Button label="Cancel" variant="text" onClick={handleCancel} />
        <Button
          label="OK"
          variant="filled"
          onClick={handleConfirm}
          disabled={selected === null}
        />
      </View>
    </View>
  );

  if (variant === "docked") {
    return open ? panel : null;
  }

  if (!open) return null;

  const scrim = resolveThemeColor(theme, "scrim") ?? FALLBACK.scrim;

  return (
    <Modal visible={open} transparent statusBarTranslucent onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          backgroundColor: scrim + "52", // 32% opacity (same as web)
        }}
      >
        {/* Tapping outside the panel closes it (web scrim equivalent). */}
        <Pressable
          onPress={onClose}
          accessibilityLabel="Close date picker"
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        {panel}
      </View>
    </Modal>
  );
};

export { DatePicker };