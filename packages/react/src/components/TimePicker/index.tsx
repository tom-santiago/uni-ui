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
  /** Current value in "HH:MM" (24h) format. */
  value?: string;
  /** Called when the selection is confirmed. */
  onChange?: (value: string) => void;
  /** Controls the modal open state. */
  open?: boolean;
  /** Called when closing the modal (cancel, scrim, Escape). */
  onClose?: () => void;
  /** Accessible label for the component. */
  label?: string;
  /** Disables interaction. */
  disabled?: boolean;
  /** Appearance of the component (size, color, variant). */
  appearance?: TimePickerAppearance;
  /** Hour format: "24" for a 0-23 clock, "12" for a 1-12 clock with AM/PM.
   *  When omitted, the user chooses between 24/12 via buttons in the modal. */
  hourFormat?: "24" | "12";
  /** Additional CSS classes. */
  className?: string;
  /** Text appearance (color, weight and size). */
  text?: TextAppearanceProps;
  /** Custom border. */
  border?: BorderAppearanceProps;
  /** Panel shadow. */
  shadow?: ShadowProps | string;
  /** Panel dimensions (height and width). */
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
  label = "Select a time",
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
  // When hourFormat is not provided, the user chooses 24h or 12h via buttons
  const [is24hState, setIs24hState] = useState(false);
  const is24h = hourFormat !== undefined ? hourFormat === "24" : is24hState;

  // Text being edited in the typing inputs (empty = show the state value)
  const [hourText, setHourText] = useState("");
  const [minuteText, setMinuteText] = useState("");
  // Field being typed in: controls showing the hint below the hour picker
  const [typingHint, setTypingHint] = useState<"hour" | "minute" | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // Valid ranges for each field according to the selected format
  const hourMax = is24h ? 23 : 12;
  const hourMin = is24h ? 0 : 1;

  // When leaving a typing field, validates and normalizes the state
  // (e.g. "5" -> "05"). The input is controlled by React - there is no
  // imperative DOM mutation of `input.value`.
  const normalizeTypedText = (mode: "hour" | "minute") => {
    const text = mode === "hour" ? hourText : minuteText;
    if (!text) return; // empty: keep the display value from the state

    const max = mode === "minute" ? 59 : hourMax;
    const min = mode === "hour" ? hourMin : 0;
    const num = Number(text);

    // Out of range: keeps the error visible and the state intact.
    // The OK button stays disabled until the user fixes it.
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

  // Typing error: complete text (2 digits) outside the valid range.
  // With 1 digit there is no error: the second digit may still complete
  // a valid value
  // (ex.: "0" -> "05").
  const hourOutOfRange =
    hourText.length === 2 &&
    (Number(hourText) < hourMin || Number(hourText) > hourMax);
  const minuteOutOfRange = minuteText.length === 2 && Number(minuteText) > 59;

  // Syncs internal state when the external value changes.
  // The dial reset (dialMode/text) happens on open (below):
  // external updates to `value` while the picker is open must not
  // switch the selection mode under the user.
  useEffect(() => {
    const p = parseTime(value);
    if (p) {
      setSelectedHour(p.hour);
      setSelectedMinute(p.minute);
      setIsAM(p.hour < 12);
    }
  }, [value]);

  // On opening the picker, resets the interaction state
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

    // Uses ref-counted scroll lock so multiple simultaneous modals
    // do not leave the body stuck when one closes.
    lockScroll();

    return () => {
      releaseScrollLock();
      previouslyFocused.current?.focus();
    };
  }, [open, variant]);

  // Keyboard: Escape closes, Tab cycles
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

  // Disabled state
  if (disabled) {
    return (
      <div className={classNames} aria-disabled="true">
        <span className={styles["timepicker-placeholder"]}>
          <ClockIcon size={16} />
          {value ? value : "Select a time"}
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
              aria-label="12-hour format"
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
              aria-label="24-hour format"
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
            {/* Controlled input over the button: keeps the layout intact
                and allows typing (physical or on-screen keyboard on
                mobile) when clicking/tapping the field. The value is
                always derived from the React state (`hourText`) - no
                imperative DOM mutation. */}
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
              aria-label={is24h ? "Type hour (0 to 23)" : "Type hour (1 to 12)"}
              onClick={() => setDialMode("hour")}
              onFocus={() => {
                setDialMode("hour");
                setTypingHint("hour");
                if (!hourText)
                  setHourText(String(displayHour).padStart(2, "0"));
              }}
              onChange={(e) => {
                // Syncs the typed value (Backspace among others) with the state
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
              aria-label="Type minute (0 to 59)"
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

        {/* Typing hint: the space is already reserved (nothing shifts);
            the text appears below the hour picker when clicking the field */}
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
              ? `Enter a value from 0 to 23`
              : `Enter a value from 1 to 12`
            : minuteOutOfRange
              ? "Enter a value from 0 to 59"
              : typingHint === "hour"
                ? is24h
                  ? "Enter the desired hour (00 to 23)"
                  : "Enter the desired hour (01 to 12)"
                : typingHint === "minute"
                  ? "Enter the desired minutes (00 to 59)"
                  : ""}
        </span>
      </div>

      {/* Actions */}
      <div className={styles["timepicker-actions"]}>
        <Button label="Cancel" variant="text" onClick={handleCancel} />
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
