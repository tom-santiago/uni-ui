"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "../Button";
import {
  ArrowDropDownIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "../icons";
import { lockScroll, releaseScrollLock } from "../../utils/scrollLock";
import { resolveShadow } from "../../utils/shadow";
import styles from "./DatePicker.module.css";
import type { ShadowProps } from "uni-ui-core";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

export type DatePickerVariant = "modal" | "docked";

export interface DatePickerAppearance {
  size?: SizesNamesTypes;
  background?: ColorNamesTypes;
  variant?: DatePickerVariant;
}

export interface DatePickerProps {
  /** Data selecionada (controlada). */
  value?: Date | string;
  /** Chamado ao confirmar a seleção (botão OK). */
  onChange?: (date: Date) => void;
  /** Controla a abertura do seletor. */
  open?: boolean;
  /** Chamado ao fechar o seletor (sem confirmar). */
  onClose?: () => void;
  /** Rótulo acessível do seletor. */
  label?: string;
  /** Desabilita o seletor. */
  disabled?: boolean;
  /** Data mínima selecionável. */
  min?: Date | string;
  /** Data máxima selecionável. */
  max?: Date | string;
  /** Aparência do componente (tamanho, cor e variante). */
  appearance?: DatePickerAppearance;
  /** Classes CSS adicionais. */
  className?: string;
  /** Aparência do texto (cor, peso e tamanho). */
  text?: TextAppearanceProps;
  /** Borda personalizada. */
  border?: BorderAppearanceProps;
  /** Sombra do painel. */
  shadow?: ShadowProps | string;
  /** Dimensões do painel (altura e largura). */
  dimension?: DimensionProps;
}

const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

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

interface DayCell {
  date: Date;
  inMonth: boolean;
}

function buildMonthGrid(year: number, month: number): DayCell[] {
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay(); // 0 = domingo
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
  className = "",
  text,
  border,
  shadow,
  dimension,
}) => {
  const { variant = "modal" } = appearance ?? {};

  const appearanceResolved: DatePickerAppearance = {
    size: appearance?.size ?? "medium",
    background: appearance?.background,
    variant,
  };

  const textResolved: TextAppearanceProps = {
    color: text?.color,
    weight: text?.weight,
    size: text?.size,
  };

  const borderResolved: BorderAppearanceProps = {
    color: border?.color,
    style: border?.style,
    width: border?.width,
  };

  const dimensionResolved: DimensionProps = {
    height: dimension?.height,
    width: dimension?.width,
  };

  const autoId = React.useId();
  const gridId = `${autoId}-grid`;

  const [viewDate, setViewDate] = useState<Date>(() => new Date());
  const [selected, setSelected] = useState<Date | null>(null);
  const [view, setView] = useState<"calendar" | "months" | "years">("calendar");
  // Offset em páginas de 12 anos a partir da visão de calendário.
  const [yearPageOffset, setYearPageOffset] = useState(0);

  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const minDate = useMemo(() => parseDate(min), [min]);
  const maxDate = useMemo(() => parseDate(max), [max]);

  // Sincroniza estado interno quando o seletor abre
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

  // Trava scroll do body quando modal
  useEffect(() => {
    if (open && variant === "modal") {
      // Usa scroll lock com contador de referência para suportar múltiplos
      // modais simultâneos sem deixar o body travado ao fechar.
      lockScroll();
      return () => {
        releaseScrollLock();
      };
    }
    return undefined;
  }, [open, variant]);

  // Foco inicial + trap de foco + Esc (modal)
  useEffect(() => {
    if (!open || variant !== "modal") return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const panel = panelRef.current;
    const focusables = panel
      ? Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ),
        )
      : [];
    focusables[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
        return;
      }

      if (event.key !== "Tab" || !panel) return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [open, variant, onClose]);

  const grid = useMemo(
    () => buildMonthGrid(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate],
  );

  const today = useMemo(() => new Date(), []);

  const yearRange = useMemo(() => {
    // Página centrada no ano da visão de calendário, paginável em blocos de 12.
    const current = viewDate.getFullYear() + yearPageOffset;
    const start = current - (current % 12);
    return {
      start,
      end: start + 11,
      canPrev: start > 0,
      // Permite navegar até ~90 anos no futuro.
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

  const selectMonth = useCallback(
    (month: number) => {
      // Mantém o ano em navegação fixado: o mês escolhido aplica-se ao ano
      // que o usuário está visitando (viewDate), não ao ano da seleção
      // anterior (que pode ser de outro ano).
      setViewDate((prev) => new Date(prev.getFullYear(), month, 1));
      setView("calendar");
    },
    [],
  );

  const handleConfirm = useCallback(() => {
    if (selected) onChange?.(selected);
    onClose?.();
  }, [selected, onChange, onClose]);

  const handleCancel = useCallback(() => {
    onClose?.();
  }, [onClose]);

  const classNames = [
    styles["uni-datepicker"],
    styles[`uni-datepicker-${variant}`],
    disabled ? styles["uni-datepicker-disabled"] : "",
    className,

    `size-${appearanceResolved.size}`,
    textResolved.color && `text-color-${textResolved.color}`,
    borderResolved.color && `border-color-${borderResolved.color}`,
  ]
    .filter(Boolean)
    .join(" ");

  const shadowValue = resolveShadow(shadow);

  const styleVars: React.CSSProperties = {
    "--shadow": shadowValue,
    ...(textResolved.size != null
      ? { fontSize: `${textResolved.size}px` }
      : {}),
    ...(textResolved.weight != null ? { fontWeight: textResolved.weight } : {}),
    ...(borderResolved.width != null
      ? { borderWidth: `${borderResolved.width}px` }
      : {}),
    ...(borderResolved.style != null
      ? { borderStyle: borderResolved.style }
      : {}),
    ...resolveDimensionStyle(dimensionResolved),
  } as React.CSSProperties;

  const panel = (
    <div
      ref={panelRef}
      className={styles["uni-datepicker-panel"]}
      style={styleVars}
      role={variant === "modal" ? "dialog" : undefined}
      aria-modal={variant === "modal" ? true : undefined}
      aria-label={label ?? "Seletor de data"}
    >
      {view === "calendar" ? (
        <>
          <div className={styles["uni-datepicker-toolbar"]}>
            <button
              type="button"
              className={styles["uni-datepicker-year-title"]}
              onClick={() => {
                setYearPageOffset(0);
                setView("years");
              }}
              aria-label={`Escolher ano, ${viewDate.getFullYear()}`}
            >
              {viewDate.getFullYear()}
              <ArrowDropDownIcon size={18} />
            </button>
            <div className={styles["uni-datepicker-month-nav"]}>
              <button
                type="button"
                className={styles["uni-datepicker-nav"]}
                onClick={goPrevMonth}
                disabled={isPrevMonthDisabled}
                aria-label="Mês anterior"
              >
                <ChevronLeftIcon size={18} />
              </button>
              <button
                type="button"
                className={styles["uni-datepicker-month"]}
                onClick={() => setView("months")}
                aria-label={`Escolher mês, ${MONTHS[viewDate.getMonth()]}`}
              >
                {MONTHS[viewDate.getMonth()]}
                <ArrowDropDownIcon size={18} />
              </button>
              <button
                type="button"
                className={styles["uni-datepicker-nav"]}
                onClick={goNextMonth}
                disabled={isNextMonthDisabled}
                aria-label="Próximo mês"
              >
                <ChevronRightIcon size={18} />
              </button>
            </div>
          </div>

          <div className={styles["uni-datepicker-weekdays"]} aria-hidden="true">
            {WEEKDAYS.map((day) => (
              <span key={day} className={styles["uni-datepicker-weekday"]}>
                {day}
              </span>
            ))}
          </div>

          <div
            id={gridId}
            className={styles["uni-datepicker-grid"]}
            role="grid"
            aria-label={label ?? "Calendário"}
          >
            {grid.map((cell) => {
              const isSelected =
                selected !== null && isSameDay(cell.date, selected);
              const isToday = isSameDay(cell.date, today);
              const dayDisabled = isDayDisabled(cell.date);
              const weekday = cell.date.getDay();
              const isWeekend = weekday === 0 || weekday === 6; // domingo ou sábado

              const dayClasses = [
                styles["uni-datepicker-day"],
                isWeekend ? styles["uni-datepicker-day-weekend"] : "",
                cell.inMonth ? "" : styles["uni-datepicker-day-outside"],
                isSelected ? styles["uni-datepicker-day-selected"] : "",
                isToday ? styles["uni-datepicker-day-today"] : "",
                dayDisabled ? styles["uni-datepicker-day-disabled"] : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={cell.date.toISOString()}
                  type="button"
                  role="gridcell"
                  className={dayClasses}
                  disabled={dayDisabled}
                  aria-selected={isSelected}
                  aria-label={cell.date.toLocaleDateString("pt-BR")}
                  onClick={() => setSelected(cell.date)}
                >
                  {cell.date.getDate()}
                </button>
              );
            })}
          </div>
        </>
      ) : view === "years" ? (
        <>
          <div className={styles["uni-datepicker-toolbar"]}>
            <div className={styles["uni-datepicker-month-nav"]}>
              {/* Faixas crescem da esquerda para a direita: chevron_left vai
                  para a faixa mais antiga. */}
              <button
                type="button"
                className={styles["uni-datepicker-nav"]}
                onClick={goPrevYears}
                disabled={!yearRange.canPrev}
                aria-label="Faixa de anos anterior"
              >
                <ChevronLeftIcon size={18} />
              </button>
            </div>
            <span className={styles["uni-datepicker-year-range"]}>
              {yearRange.start} – {yearRange.end}
            </span>
            <div className={styles["uni-datepicker-month-nav"]}>
              <button
                type="button"
                className={styles["uni-datepicker-nav"]}
                onClick={goNextYears}
                disabled={!yearRange.canNext}
                aria-label="Próxima faixa de anos"
              >
                <ChevronRightIcon size={18} />
              </button>
            </div>
          </div>

          <div
            className={styles["uni-datepicker-years"]}
            role="listbox"
            aria-label="Anos"
          >
            {years.map((year) => {
              const isSelectedYear =
                selected !== null && selected.getFullYear() === year;
              const isCurrentYear = year === today.getFullYear();

              const yearClasses = [
                styles["uni-datepicker-year"],
                isSelectedYear ? styles["uni-datepicker-year-selected"] : "",
                isCurrentYear ? styles["uni-datepicker-year-current"] : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={year}
                  type="button"
                  role="option"
                  aria-selected={isSelectedYear}
                  className={yearClasses}
                  onClick={() => selectYear(year)}
                >
                  {year}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div
          className={styles["uni-datepicker-months"]}
          role="listbox"
          aria-label="Meses"
        >
          {MONTHS.map((month, index) => {
            const isCurrentMonth =
              index === today.getMonth() &&
              viewDate.getFullYear() === today.getFullYear();
            const isSelectedMonth =
              selected !== null &&
              selected.getMonth() === index &&
              selected.getFullYear() === viewDate.getFullYear();

            const monthItemClasses = [
              styles["uni-datepicker-month-item"],
              isSelectedMonth ? styles["uni-datepicker-year-selected"] : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={month}
                type="button"
                role="option"
                aria-selected={isSelectedMonth}
                className={monthItemClasses}
                onClick={() => selectMonth(index)}
              >
                {month}
                {isCurrentMonth && !isSelectedMonth ? (
                  <span className={styles["uni-datepicker-month-current-dot"]} />
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      <div className={styles["uni-datepicker-actions"]}>
        <Button label="Cancelar" variant="text" onClick={handleCancel} />
        <Button
          label="OK"
          variant="filled"
          onClick={handleConfirm}
          disabled={selected === null}
        />
      </div>
    </div>
  );

  if (disabled) {
    return (
      <div className={classNames} aria-disabled="true">
        <span className={styles["uni-datepicker-placeholder"]}>
          <CalendarIcon size={16} />
          {parseDate(value)?.toLocaleDateString("pt-BR") ??
            "Selecione uma data"}
        </span>
      </div>
    );
  }

  if (variant === "docked") {
    return <div className={classNames}>{open && panel}</div>;
  }

  if (!open) return null;

  return createPortal(
    <div
      className={classNames}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      {panel}
    </div>,
    document.body,
  );
};

export { DatePicker };
