"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "../Button";
import { ClockIcon } from "../icons";
import { lockScroll, releaseScrollLock } from "../../utils/scrollLock";
import { resolveShadow } from "../../utils/shadow";
import styles from "./TimePicker.module.css";
import type { ShadowProps } from "uni-ui-core";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

export type TimePickerVariant = "modal" | "docked";

export interface TimePickerAppearance {
  size?: SizesNamesTypes;
  background?: ColorNamesTypes;
  variant?: TimePickerVariant;
}

export interface TimePickerProps {
  /** Valor atual no formato "HH:MM" (24h). */
  value?: string;
  /** Chamado ao confirmar a seleção. */
  onChange?: (value: string) => void;
  /** Controla a abertura do modal. */
  open?: boolean;
  /** Chamado ao fechar o modal (cancelar, scrim, Escape). */
  onClose?: () => void;
  /** Rótulo acessível do componente. */
  label?: string;
  /** Desabilita a interação. */
  disabled?: boolean;
  /** Aparência do componente (tamanho, cor e variante). */
  appearance?: TimePickerAppearance;
  /** Formato de hora: "24" para relógio 0–23, "12" para relógio 1–12 com AM/PM.
   *  Quando ommitido, o usuário escolhe entre 24/12 via botões no modal. */
  hourFormat?: "24" | "12";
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

function parseTime(value?: string): { hour: number; minute: number } | null {
  if (!value) return null;
  const match = value.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}


export function TimePicker({
  value,
  onChange,
  open = false,
  onClose,
  label = "Selecione um horário",
  disabled = false,
  appearance,
  hourFormat,
  className = "",
  text,
  border,
  shadow,
  dimension,
}: TimePickerProps) {
  const { variant = "modal" } = appearance ?? {};

  const appearanceResolved: TimePickerAppearance = {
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

  const parsed = parseTime(value);
  const [selectedHour, setSelectedHour] = useState(parsed?.hour ?? 12);
  const [selectedMinute, setSelectedMinute] = useState(parsed?.minute ?? 0);
  const [isAM, setIsAM] = useState(parsed ? parsed.hour < 12 : true);
  const [dialMode, setDialMode] = useState<"hour" | "minute">("hour");
  // Quando hourFormat não é fornecido, o usuário escolhe 24h ou 12h via botões
  const [is24hState, setIs24hState] = useState(false);
  const is24h = hourFormat !== undefined ? hourFormat === "24" : is24hState;

  // Texto em edição nos inputs de digitação (vazio = mostra o valor do estado)
  const [hourText, setHourText] = useState("");
  const [minuteText, setMinuteText] = useState("");
  // Campo em digitação: controla a exibição da dica abaixo do seletor de hora
  const [typingHint, setTypingHint] = useState<"hour" | "minute" | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // Intervalos válidos de cada campo conforme o formato selecionado
  const hourMax = is24h ? 23 : 12;
  const hourMin = is24h ? 0 : 1;

  // Ao sair de um campo de digitação, valida e normaliza o estado
  // (ex.: "5" -> "05"). O input é controlado pelo React — não há
  // mutação imperativa de DOM em `input.value`.
  const normalizeTypedText = (mode: "hour" | "minute") => {
    const text = mode === "hour" ? hourText : minuteText;
    if (!text) return; // vazio: mantém o valor de exibição do estado

    const max = mode === "minute" ? 59 : hourMax;
    const min = mode === "hour" ? hourMin : 0;
    const num = Number(text);

    // Fora do intervalo: mantém o erro visível e o estado intacto.
    // O botão OK continuará desabilitado até o usuário corrigir.
    if (num > max || num < min) return;

    const normalized = String(num).padStart(2, "0");
    if (mode === "hour") {
      setHourText(normalized);
      setSelectedHour(num);
    } else {
      setMinuteText(normalized);
      setSelectedMinute(num);
    }
  };

  // Erro de digitação: texto completo (2 dígitos) fora do intervalo válido.
  // Com 1 dígito não há erro: o segundo pode ainda completar um valor válido
  // (ex.: "0" -> "05").
  const hourOutOfRange =
    hourText.length === 2 &&
    (Number(hourText) < hourMin || Number(hourText) > hourMax);
  const minuteOutOfRange = minuteText.length === 2 && Number(minuteText) > 59;

  // Sincroniza o estado interno quando o valor externo muda.
  // O reset do dial (dialMode/textos) acontece na abertura (abaixo):
  // atualizações externas de `value` com o picker aberto não devem
  // trocar o modo de seleção embaixo do usuário.
  useEffect(() => {
    const p = parseTime(value);
    if (p) {
      setSelectedHour(p.hour);
      setSelectedMinute(p.minute);
      setIsAM(p.hour < 12);
    }
  }, [value]);

  // Na abertura do seletor, reseta o estado da interação
  useEffect(() => {
    if (!open) return;
    setDialMode("hour");
    setHourText("");
    setMinuteText("");
    setTypingHint(null);
  }, [open]);

  // Foco e scroll lock
  useEffect(() => {
    if (!open || variant !== "modal") return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.focus();

    // Usa scroll lock com contador de referência para suportar múltiplos
    // modais simultâneos sem deixar o body travado ao fechar.
    lockScroll();

    return () => {
      releaseScrollLock();
      previouslyFocused.current?.focus();
    };
  }, [open, variant]);

  // Teclado: Escape fecha, Tab faz ciclo
  useEffect(() => {
    if (!open || variant !== "modal") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose?.();
        return;
      }
      if (event.key === "Tab") {
        const panel = panelRef.current;
        if (!panel) return;
        const focusable = panel.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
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
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, variant, onClose]);

  const handleConfirm = () => {
    if (hourOutOfRange || minuteOutOfRange) return;
    let hour = selectedHour;
    if (!is24h) {
      if (isAM && hour === 12) hour = 0;
      if (!isAM && hour !== 12) hour += 12;
    }
    onChange?.(formatTime(hour, selectedMinute));
    onClose?.();
  };

  const handleCancel = () => {
    onClose?.();
  };

  const classNames = [
    styles["timepicker"],
    styles[`timepicker-${variant}`],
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

  // Estado desabilitado
  if (disabled) {
    return (
      <div className={classNames} aria-disabled="true">
        <span className={styles["timepicker-placeholder"]}>
          <ClockIcon size={16} />
          {value ? value : "Selecione um horário"}
        </span>
      </div>
    );
  }

  const displayHour = is24h ? selectedHour : selectedHour % 12 || 12;

  const panel = (
    <div
      ref={panelRef}
      className={styles["timepicker-panel"]}
      style={styleVars}
      role="dialog"
      aria-modal={variant === "modal" ? "true" : undefined}
      aria-label={label}
      tabIndex={-1}
    >
      {/* Header: format selector + time selector + period selector */}
      <div className={styles["timepicker-header"]}>
        {/* 24/12 format toggle: only when hourFormat prop not provided */}
        {hourFormat === undefined && (
          <div className={styles["timepicker-format-selector"]}>
            <button
              type="button"
              className={`${styles["timepicker-format-btn"]} ${!is24h ? styles["timepicker-format-active"] : ""}`}
              onClick={() => {
                setIs24hState(false);
                setDialMode("hour");
              }}
              aria-pressed={!is24h}
              aria-label="Formato 12 horas"
            >
              12h
            </button>
            <button
              type="button"
              className={`${styles["timepicker-format-btn"]} ${is24h ? styles["timepicker-format-active"] : ""}`}
              onClick={() => {
                setIs24hState(true);
                setDialMode("hour");
              }}
              aria-pressed={is24h}
              aria-label="Formato 24 horas"
            >
              24h
            </button>
          </div>
        )}

        <div className={styles["timepicker-time-selector"]}>
          <span className={styles["timepicker-time-field"]}>
            <button
              type="button"
              className={`${styles["timepicker-time-value"]} ${
                dialMode === "hour"
                  ? styles["timepicker-time-value-active"]
                  : styles["timepicker-time-value-inactive"]
              }`}
              onClick={() => setDialMode("hour")}
              aria-pressed={dialMode === "hour"}
            >
              {hourText !== ""
                ? hourText.padStart(2, "0")
                : String(displayHour).padStart(2, "0")}
            </button>
            {/* Input controlado sobre o botão: mantém o layout intacto e
                permite digitar (teclado físico ou numérico no mobile)
                ao clicar/tocar no campo. O valor é sempre derivado do
                estado React (`hourText`) — sem mutação imperativa de DOM. */}
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={2}
              tabIndex={-1}
              aria-hidden="true"
              value={hourText}
              className={`${styles["timepicker-time-input"]} ${
                dialMode === "hour"
                  ? styles["timepicker-time-input-active"]
                  : styles["timepicker-time-input-inactive"]
              }`}
              aria-label={is24h ? "Digitar hora (0 a 23)" : "Digitar hora (1 a 12)"}
              onClick={() => setDialMode("hour")}
              onFocus={() => {
                setDialMode("hour");
                setTypingHint("hour");
                if (!hourText)
                  setHourText(String(displayHour).padStart(2, "0"));
              }}
              onChange={(e) => {
                // Sincroniza o valor digitado (Backspace entre outros) com o estado
                const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
                setHourText(digits);
                const num = Number(digits);
                if (digits && num <= hourMax) setSelectedHour(num);
              }}
              onBlur={() => {
                setTypingHint(null);
                normalizeTypedText("hour");
              }}
            />
          </span>
          <span className={styles["timepicker-separator"]}>:</span>
          <span className={styles["timepicker-time-field"]}>
            <button
              type="button"
              className={`${styles["timepicker-time-value"]} ${
                dialMode === "minute"
                  ? styles["timepicker-time-value-active"]
                  : styles["timepicker-time-value-inactive"]
              }`}
              onClick={() => setDialMode("minute")}
              aria-pressed={dialMode === "minute"}
            >
              {minuteText !== ""
                ? minuteText.padStart(2, "0")
                : String(selectedMinute).padStart(2, "0")}
            </button>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={2}
              tabIndex={-1}
              aria-hidden="true"
              value={minuteText}
              className={`${styles["timepicker-time-input"]} ${
                dialMode === "minute"
                  ? styles["timepicker-time-input-active"]
                  : styles["timepicker-time-input-inactive"]
              }`}
              aria-label="Digitar minuto (0 a 59)"
              onClick={() => setDialMode("minute")}
              onFocus={() => {
                setDialMode("minute");
                setTypingHint("minute");
                if (!minuteText)
                  setMinuteText(String(selectedMinute).padStart(2, "0"));
              }}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
                setMinuteText(digits);
                const num = Number(digits);
                if (digits && num <= 59) setSelectedMinute(num);
              }}
              onBlur={() => {
                setTypingHint(null);
                normalizeTypedText("minute");
              }}
            />
          </span>
        </div>

        {/* Period selector (12h only) */}
        {!is24h && (
          <div className={styles["timepicker-period-selector"]}>
            <button
              type="button"
              className={`${styles["timepicker-period-btn"]} ${isAM ? styles["timepicker-period-active"] : ""}`}
              onClick={() => setIsAM(true)}
              aria-pressed={isAM}
            >
              AM
            </button>
            <button
              type="button"
              className={`${styles["timepicker-period-btn"]} ${!isAM ? styles["timepicker-period-active"] : ""}`}
              onClick={() => setIsAM(false)}
              aria-pressed={!isAM}
            >
              PM
            </button>
          </div>
        )}

        {/* Dica de digitação: o espaço já fica reservado (nenhum componente se
            move); o texto aparece abaixo do seletor de hora ao clicar no campo */}
        <span
          className={
            hourOutOfRange || minuteOutOfRange
              ? `${styles["timepicker-typing-hint"]} ${styles["timepicker-typing-hint-error"]}`
              : styles["timepicker-typing-hint"]
          }
          role="status"
        >
          {hourOutOfRange
            ? is24h
              ? `Digite um valor de 0 a 23`
              : `Digite um valor de 1 a 12`
            : minuteOutOfRange
              ? "Digite um valor de 0 a 59"
              : typingHint === "hour"
                ? is24h
                  ? "Digite a hora desejada (00 a 23)"
                  : "Digite a hora desejada (01 a 12)"
                : typingHint === "minute"
                  ? "Digite os minutos desejados (00 a 59)"
                  : ""}
        </span>
      </div>

      {/* Actions */}
      <div className={styles["timepicker-actions"]}>
        <Button label="Cancelar" variant="text" onClick={handleCancel} />
        <Button
          label="OK"
          variant="filled"
          onClick={handleConfirm}
          disabled={hourOutOfRange || minuteOutOfRange}
        />
      </div>
    </div>
  );

  // Docked variant
  if (variant === "docked") {
    return <div className={classNames}>{open && panel}</div>;
  }

  // Modal variant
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
}
