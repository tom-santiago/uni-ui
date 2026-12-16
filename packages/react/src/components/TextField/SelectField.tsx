"use client";

import React, { useId, useEffect, useState, useMemo, useRef } from "react";
import styles from "./TextField.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import { resolveDimensionStyle } from "../../utils/dimension";
import { resolveM3ColorPair } from "../../utils/color";
import { ArrowDropDownIcon, CircleCloseIcon } from "../icons";
import { useFormContext } from "../../contexts/FormContext";
import type { DimensionProps } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import type { TextFieldFeedback, TextFieldOption, TextFieldVariant, TextFieldSize } from ".";

export type SelectFieldMenuPosition = "bottom" | "top" | "left" | "right";

export interface SelectFieldProps {
  variant?: TextFieldVariant;
  dimension?: DimensionProps;
  size?: TextFieldSize;
  disabled?: boolean;
  label?: string;
  /** Field key inside the `Form` (default: `label`). Prefer `name`. */
  name?: string;
  /** Required field: participates in the `Form` validity aggregation. */
  required?: boolean;
  /**
   * Custom validator: receives the selected value and returns an error
   * message (`string`) or `undefined` (valid). Participates in the
   * `Form` errors (same protocol as InputField).
   */
  validate?: (value: string) => string | undefined;
  color?: ColorNamesTypes;
  className?: string;
  feedback?: TextFieldFeedback;
  options: TextFieldOption[];
  /** Selected value (controlled mode). */
  value?: string;
  onChange?: (value: string) => void;
  clearable?: boolean;
  shadow?: ShadowProps | string;
  /**
   * Position of the options menu relative to the field:
   * - `"bottom"` (default): opens downward.
   * - `"top"`: opens upward.
   * - `"left"`: opens to the left.
   * - `"right"`: opens to the right.
   */
  menuPosition?: SelectFieldMenuPosition;
}

/**
 * SelectField — Material 3 combobox/dropdown extracted from TextField.
 * Shows a readonly input with a floating label, a dropdown caret (or
 * clear button) and an options menu accessible by keyboard (arrows,
 * Home/End, Enter, Escape).
 */
export const SelectField: React.FC<SelectFieldProps> = ({
  variant = "filled",
  label,
  name,
  required = false,
  validate,
  dimension,
  size = "default",
  color,
  disabled = false,
  className,
  feedback,
  options,
  value: controlledValue,
  onChange,
  clearable = true,
  shadow,
  menuPosition = "bottom",
}) => {
  const id = useId();
  const menuId = `${id}-menu`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Stable field key in the Form (same protocol as InputField).
  const fieldKey = name ?? label ?? id;
  const {
    setFieldValue,
    setFieldValidity,
    setError,
    markFieldTouched,
    resetToken,
    submitAttempted,
    crossErrors,
    defaultValues,
  } = useFormContext() ?? {};

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // Initial value (when uncontrolled) comes from the Form's `defaultValues`.
  const [internalValue, setInternalValue] = useState(() => {
    const initial = defaultValues?.[fieldKey];
    return initial != null ? String(initial) : "";
  });

  const isControlled = controlledValue !== undefined;
  const selectValue = isControlled ? controlledValue : internalValue;

  const selectedOption = options.find((opt) => opt.value === selectValue);
  const selectDisplayLabel = selectedOption?.label ?? selectValue;
  const hasSelection = selectValue.length > 0;

  // ── Validation (field validator > empty required > cross-field) ────────
  const validateMessage = validate?.(selectValue);
  const requiredMessage =
    required && !hasSelection && submitAttempted
      ? "Required field"
      : undefined;
  const crossMessage = submitAttempted ? crossErrors?.[fieldKey] : undefined;
  const displayMessage = crossMessage ?? (validateMessage ?? requiredMessage);

  // ── Close menu on outside click or Escape ──────────────────────────────
  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [menuOpen]);

  // ── M3 height (same logic as InputField) ───────────────────────────────
  const isDense = size === "dense";
  const defaultHeight =
    variant === "outlined" ? (isDense ? 48 : 56) : isDense ? 40 : 56;

  const { height: dimensionHeight, width: dimensionWidth } = dimension ?? {};
  const styleVars = useMemo<React.CSSProperties>(() => {
    const pair = variant === "filled" ? resolveM3ColorPair(color) : null;
    const height =
      dimensionHeight != null
        ? typeof dimensionHeight === "number"
          ? `${dimensionHeight}px`
          : dimensionHeight
        : `${defaultHeight}px`;
    return {
      ...resolveDimensionStyle({ width: dimensionWidth }),
      "--tf-height": height,
      ...(pair ? { "--tf-bg": pair.bg, "--tf-fg": pair.fg } : {}),
    };
  }, [color, variant, dimensionHeight, dimensionWidth, defaultHeight]);

  const labelFloated = hasSelection;

  // ── Selection ──────────────────────────────────────────────────────────
  const handleSelect = (opt: TextFieldOption) => {
    if (!isControlled) setInternalValue(opt.value);
    onChange?.(opt.value);
    setMenuOpen(false);
    inputRef.current?.focus();
  };

  const handleClear = () => {
    if (!isControlled) setInternalValue("");
    onChange?.("");
    setMenuOpen(false);
  };

  // ── Keyboard navigation (WAI-ARIA combobox pattern) ────────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!menuOpen) {
          setMenuOpen(true);
          setActiveIndex(0);
        } else {
          setActiveIndex((i) => Math.min(i + 1, options.length - 1));
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        if (menuOpen) setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        if (menuOpen) { e.preventDefault(); setActiveIndex(0); }
        break;
      case "End":
        if (menuOpen) { e.preventDefault(); setActiveIndex(options.length - 1); }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (menuOpen && activeIndex >= 0) {
          handleSelect(options[activeIndex]);
        } else {
          setMenuOpen(true);
          const selIdx = options.findIndex((o) => o.value === selectValue);
          setActiveIndex(selIdx >= 0 ? selIdx : 0);
        }
        break;
      case "Escape":
        setMenuOpen(false);
        break;
      case "Tab":
        setMenuOpen(false);
        break;
    }
  };

  // ── Form integrity (same protocol as InputField) ───────────────────────
  // Live value registered in the Form on every selection/clear.
  useEffect(() => {
    setFieldValue?.(fieldKey, selectValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, selectValue]);
  // `required`: mandatory selection (no selection = invalid).
  useEffect(() => {
    if (!required) return;
    setFieldValidity?.(fieldKey, selectValue.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, required, selectValue]);
  // Error message registered in the Form (field validator).
  useEffect(() => {
    setError?.(fieldKey, validateMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, validateMessage]);
  useEffect(
    () => () => {
      if (required) setFieldValidity?.(fieldKey, true);
      setError?.(fieldKey, undefined);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [],
  );
  // The Form's `reset()`: the internal selection returns to the `defaultValues` value.
  const firstResetRun = useRef(true);
  useEffect(() => {
    if (firstResetRun.current) {
      firstResetRun.current = false;
      return;
    }
    if (!isControlled) {
      const initial = defaultValues?.[fieldKey];
      setInternalValue(initial != null ? String(initial) : "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetToken]);

  // ── Classes ────────────────────────────────────────────────────────────
  const classes = useMemo(
    () =>
      [
        styles.container,
        className,
        variant === "filled" && styles.variant_filled,
        variant === "outlined" && styles.variant_outlined,
        displayMessage !== undefined && styles.has_error,
      ]
        .filter(Boolean)
        .join(" "),
    [className, variant, displayMessage],
  );

  // ── Support feedback: error > helper (same priority as InputField) ────
  const supportElement =
    displayMessage !== undefined ? (
      <span
        className={styles.feedback_error}
        role="status"
        aria-live="polite"
      >
        {displayMessage}
      </span>
    ) : feedback?.helper ? (
      <span className={styles.feedback_helper}>{feedback.helper}</span>
    ) : null;

  return (
    <div className={classes} style={styleVars} ref={rootRef}>
      <div className={styles.field}>
        <input
          id={id}
          ref={inputRef}
          type="text"
          name={fieldKey}
          readOnly
          role="combobox"
          aria-expanded={menuOpen}
          aria-invalid={displayMessage !== undefined}
          aria-controls={menuId}
          aria-activedescendant={
            menuOpen && activeIndex >= 0 ? `${menuId}-option-${activeIndex}` : undefined
          }
          className={styles.input_field}
          placeholder={labelFloated ? " " : label ? " " : undefined}
          value={selectDisplayLabel}
          disabled={disabled}
          onClick={() => {
            setMenuOpen((v) => !v);
            const selIdx = options.findIndex((o) => o.value === selectValue);
            setActiveIndex(selIdx >= 0 ? selIdx : 0);
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => markFieldTouched?.(fieldKey)}
        />

        {label && (
          <label
            htmlFor={id}
            className={`${styles.label} ${labelFloated ? styles.label_floated : ""}`}
          >
            {label}
          </label>
        )}

        {/* Clear button or dropdown caret */}
        {clearable && hasSelection && !disabled ? (
          <button
            type="button"
            className={styles.icon_right}
            aria-label="Clear selection"
            // Does not steal focus on click (same behavior as the
            // InputField clear button).
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
          >
            <CircleCloseIcon size={20} />
          </button>
        ) : (
          <button
            type="button"
            className={`${styles.icon_right} ${menuOpen ? styles.select_caret_open : ""}`}
            aria-label={menuOpen ? "Close options" : "Open options"}
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen((v) => !v);
              if (!menuOpen) {
                const selIdx = options.findIndex((o) => o.value === selectValue);
                setActiveIndex(selIdx >= 0 ? selIdx : 0);
              }
            }}
          >
            <ArrowDropDownIcon size={24} />
          </button>
        )}

        {menuOpen && (
          <ul
            id={menuId}
            className={`${styles.select_menu} ${
              menuPosition === "top"
                ? styles.select_menu_top
                : menuPosition === "left"
                  ? styles.select_menu_left
                  : menuPosition === "right"
                    ? styles.select_menu_right
                    : ""
            }`}
            style={{ boxShadow: resolveShadow(shadow) }}
            role="listbox"
          >
            {options.map((opt, index) => {
              const selected = opt.value === selectValue;
              const active = index === activeIndex;
              return (
                <li
                  key={opt.value}
                  id={`${menuId}-option-${index}`}
                  className={`${styles.select_option} ${
                    selected ? styles.select_option_selected : ""
                  } ${active ? styles.select_option_active : ""}`}
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleSelect(opt)}
                >
                  {opt.label}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {supportElement}
    </div>
  );
};