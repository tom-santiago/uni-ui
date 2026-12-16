"use client";

import React, { useId, useEffect, useMemo, useRef, useState } from "react";
import styles from "./TextField.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";
import { resolveM3ColorPair } from "../../utils/color";
import { handleChangePhone } from "./utils/phone";
import { isValidEmail } from "./validate/email";
import { isValidPhone } from "./validate/phone";
import { handleChangeEmail } from "./utils/email";
import { isValidDate } from "./validate/date";
import { handleChangeDate } from "./utils/date";
import {
  CircleCloseIcon,
  ErrorIcon,
  EyeCloseIcon,
  EyeOpenIcon,
} from "../icons";
import { useFormContext } from "../../contexts/FormContext";
import { handleChangeText } from "./utils/text";
import { handleChangeNumber } from "./utils/number";
import { handleChangePassword } from "./utils/password";
import type { DimensionProps } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";
import { SelectField } from "./SelectField";

export type TextFieldVariant = "filled" | "outlined";

/**
 * Field height (M3): 56px default; `dense` uses 40px (filled) and
 * 48px (outlined). `dimension.height` takes precedence over the default.
 */
export type TextFieldSize = "default" | "dense";

export type TextFieldType =
  | "text with spaces"
  | "text without spaces"
  | "email"
  | "phone"
  | "date"
  | "time"
  | "password"
  | "number"
  | "url"
  | "search";

export type DateFormat =
  | "DD/MM/YYYY"
  | "MM/DD/YYYY"
  | "YYYY/MM/DD"
  | "DD-MM-YYYY"
  | "MM-DD-YYYY"
  | "YYYY-MM-DD"
  | "DD.MM.YYYY"
  | "MM.DD.YYYY"
  | "YYYY.MM.DD";

export interface TextFieldFeedback {
  helper?: string;
  error?: string;
}

/**
 * Default error messages per type (UX: the user knows what to fix).
 * Shown on blur — Material Design recommends validating after the
 * interaction, not while typing. Without a message here, DEFAULT_ERROR_TEXT applies.
 */
const TYPE_ERROR_MESSAGES: Partial<Record<TextFieldType, string>> = {
  email: "Invalid email",
  phone: "Invalid phone: use area code + 9 digits",
  date: "Invalid date for the selected format",
};

/**
 * Format hints per type (UX: guide before erroring). Used as the
 * placeholder when the user does not provide one — visible only while the
 * field is focused and empty, never competing with the label.
 */
const TYPE_PLACEHOLDER_HINTS: Partial<Record<TextFieldType, string>> = {
  email: "name@example.com",
  phone: "(12) 3456-7890",
  url: "https://example.com",
};

/** inputMode per type (correct keyboard on mobile — M3 recommends constraints). */
const TYPE_INPUT_MODES: Partial<
  Record<
    TextFieldType,
    React.InputHTMLAttributes<HTMLInputElement>["inputMode"]
  >
> = {
  phone: "tel",
  number: "numeric",
  email: "email",
  date: "numeric",
  url: "url",
  search: "search",
};

/** Option shown in the selection menu (`options` mode). */
export interface TextFieldOption {
  /** Value returned in `onChange`. */
  value: string;
  /** Text displayed in the menu. */
  label: string;
}

export interface TextFieldProps {
  variant?: TextFieldVariant;
  dimension?: DimensionProps;
  /** M3 field height: `dense` reduces to 40/48px. */
  size?: TextFieldSize;
  disabled?: boolean;
  label?: string;
  /**
   * Field key inside the `Form` (`values`/`FormData`). Falls back to the
   * `label` when omitted. Prefer `name`: labels are free text and can
   * collide across different sections of the form.
   */
  name?: string;
  /**
   * Required field: participates in the `Form` aggregation — empty,
   * it blocks submit (a `type="submit"` button inside the Form becomes
   * automatically disabled) and is not counted as valid in `values`.
   */
  required?: boolean;
  /**
   * Custom field validator: receives the current value and returns an
   * error message (`string`) or `undefined` (valid). Shown on blur or on
   * a submit attempt; participates in the Form error aggregation.
   * Complements `required`/type validation.
   */
  validate?: (value: string) => string | undefined;
  color?: ColorNamesTypes;
  /**
   * Icon shown on the left: visible while the field is focused or has a
   * typed value; disappears when empty and unfocused.
   */
  leftIcon?: React.ReactNode;
  placeholder?: string;
  type?: TextFieldType;
  className?: string;
  feedback?: TextFieldFeedback;
  dateFormat?: DateFormat;
  /**
   * Character counter (M3 support), shown in the support text slot.
   * With `maxLength`, shows `current/max`.
   */
  characterCount?: boolean;
  /** Limits the field input. */
  maxLength?: number;
  /**
   * Selection mode: when provided, the field becomes a dropdown and
   * clicking opens a menu with options to select.
   */
  options?: TextFieldOption[];
  /**
   * Field value. When provided, the field becomes controlled in both
   * modes (text and selection); when omitted, control is internal.
   */
  value?: string;
  /** Called on every value change (text) or on choose/clear (selection). */
  onChange?: (value: string) => void;
  /**
   * Selection mode: shows a clear (X) button when there is a selection.
   * Default: true.
   */
  clearable?: boolean;
  /**
   * Shadow of the options menu (selection mode).
   * Follows the same convention as the other components (`ShadowProps | string`).
   */
  shadow?: ShadowProps | string;
  /**
   * Position of the options menu relative to the field (selection mode):
   * `"bottom"` (default), `"top"`, `"left"` or `"right"`.
   */
  menuPosition?: import("./SelectField").SelectFieldMenuPosition;
}

const DEFAULT_ERROR_TEXT = "Error";

/**
 * TextField — Material 3 text field.
 * - Without `options`: text input (masks, validation, password, etc.).
 * - With `options`: dropdown/combobox (selection mode), extracted to
 *   `SelectField` to keep the main component lean.
 */
export const TextField: React.FC<TextFieldProps> = (props) =>
  props.options !== undefined ? (
    <SelectField {...props} options={props.options} />
  ) : (
    <InputField {...props} />
  );

const InputField: React.FC<TextFieldProps> = ({
  variant = "filled",
  label,
  name,
  required = false,
  validate,
  dimension,
  size = "default",
  color,
  disabled = false,
  type = "text with spaces",
  leftIcon,
  placeholder,
  className,
  dateFormat,
  feedback,
  characterCount = false,
  maxLength,
  value: controlledValue,
  onChange,
}) => {
  const id = useId();
  const formContext = useFormContext();

  // Stable field key in the Form: explicit `name` > label > generated id.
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
  } = formContext ?? {};

  // Controlled/uncontrolled: without `value`, state is internal (React default).
  // The initial value (when uncontrolled) comes from the Form's `defaultValues`.
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState(() => {
    const initial = defaultValues?.[fieldKey];
    return initial != null ? String(initial) : "";
  });
  const value = isControlled ? controlledValue : internalValue;
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // M3 text field: intrinsic metrics (56px default; 40/48px in `dense`),
  // no external spacing scale.
  const isDense = size === "dense";
  const defaultHeight =
    variant === "outlined" ? (isDense ? 48 : 56) : isDense ? 40 : 56;

  // ── Validation ─────────────────────────────────────────────────────────
  // Format invalidity is raw (independent of focus): registration in the
  // Form and display follow separate rules. Material pattern: prevent
  // (masks) > report (error on blur), never while typing.
  const isPhoneInvalid =
    type === "phone" && value.length > 0 && !isValidPhone(value);
  const isEmailInvalid =
    type === "email" && value.length > 0 && !isValidEmail(value);
  const isDateInvalid =
    type === "date" &&
    value.length > 0 &&
    !isValidDate({ date: value, format: dateFormat });

  // Custom field validator: message = invalid, `undefined` = ok.
  const validateMessage = validate?.(value);
  const formatMessage =
    isPhoneInvalid || isEmailInvalid || isDateInvalid
      ? (feedback?.error ?? TYPE_ERROR_MESSAGES[type] ?? DEFAULT_ERROR_TEXT)
      : undefined;
  // Empty required field: the message only appears on a submit attempt
  // (M3: never "fight" before interaction), regardless of focus.
  const requiredMessage =
    required && value.length === 0 && submitAttempted
      ? (feedback?.error ?? "Required field")
      : undefined;
  // Cross-field validation (Form's `validate` prop): shown after a blocked
  // submit — the error points to ANOTHER field, so it does not disappear on focus here.
  const crossMessage = submitAttempted ? crossErrors?.[fieldKey] : undefined;
  // The field's own message yields space while focused (the user is
  // fixing it); required/cross-field messages persist — they explain the block.
  const ownMessage = validateMessage ?? formatMessage;
  const displayMessage =
    crossMessage ??
    (!isFocused ? (ownMessage ?? requiredMessage) : requiredMessage);
  const hasError = displayMessage !== undefined;

  // Project convention (Button): dimension and color resolved in inline style.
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

  // M3: label floats on focus/fill; placeholder appears only when the
  // label is floated and the field is empty (label and placeholder never together).
  // UX: without a user placeholder, uses the type's format hint.
  const labelFloated = isFocused || value.length > 0;
  const effectivePlaceholder = placeholder ?? TYPE_PLACEHOLDER_HINTS[type];
  const resolvedPlaceholder = label
    ? labelFloated && !value
      ? effectivePlaceholder
      : " "
    : effectivePlaceholder;

  // ── Value/masks (controlled or internal + onChange always notified) ─
  const setValue = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    switch (type) {
      case "phone":
        handleChangePhone({ event, setValue });
        break;
      case "email":
        handleChangeEmail({ event, setValue });
        break;
      case "date":
        handleChangeDate({ event, setValue, format: dateFormat });
        break;
      case "text with spaces":
        handleChangeText({ event, setValue, isAllowSpaces: true });
        break;
      case "text without spaces":
        handleChangeText({ event, setValue, isAllowSpaces: false });
        break;
      case "number":
        handleChangeNumber({ event, setValue });
        break;
      case "password":
        handleChangePassword({ event, setValue });
        break;
      // time, url, search and plain text: direct value.
      default:
        setValue(event.target.value);
    }
  };

  const classes = useMemo(
    () =>
      [
        styles.container,
        className,
        variant === "filled" && styles.variant_filled,
        variant === "outlined" && styles.variant_outlined,
        hasError && styles.has_error,
      ]
        .filter(Boolean)
        .join(" "),
    [className, variant, hasError],
  );

  // ── Support slot (M3): error > character counter > helper ──────────────
  // UX: type-specific message (what the user should fix).
  const feedbackId = `${id}-feedback`;
  const supportElement = hasError ? (
    <span
      id={feedbackId}
      className={styles.feedback_error}
      role="status"
      aria-live="polite"
    >
      {displayMessage ?? DEFAULT_ERROR_TEXT}
    </span>
  ) : characterCount ? (
    <span
      id={feedbackId}
      className={styles.feedback_counter}
      role="status"
      aria-live="polite"
    >
      {value.length}
      {maxLength != null ? `/${maxLength}` : ""}
    </span>
  ) : feedback?.helper ? (
    <span id={feedbackId} className={styles.feedback_helper}>
      {feedback.helper}
    </span>
  ) : null;

  // ── Form integrity: value, validity, error and reset ───────────────────
  // Live value in the Form: notified on every input change (the context
  // reads via a snapshot updated here; context callbacks are stable).
  useEffect(() => {
    setFieldValue?.(fieldKey, value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, value]);
  // Validity (raw, no focus gate): only `required` fields participate in
  // the Form aggregation; the rest never block submit.
  const isFieldValid =
    value.length > 0 &&
    !validateMessage &&
    !isPhoneInvalid &&
    !isEmailInvalid &&
    !isDateInvalid;
  useEffect(() => {
    if (!required) return;
    setFieldValidity?.(fieldKey, isFieldValid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, required, isFieldValid]);
  // The field's own error message (validator/type): feeds the
  // "validate everything" on submit attempt and the context's `errors`.
  useEffect(() => {
    setError?.(fieldKey, validateMessage ?? formatMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, validateMessage, formatMessage]);
  // Cleanup on unmount: the field leaves the aggregation and the error registry.
  useEffect(
    () => () => {
      if (required) setFieldValidity?.(fieldKey, true);
      setError?.(fieldKey, undefined);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [],
  );
  // The Form's `reset()`: fields with internal state return to their
  // initial `defaultValues` value when the token changes (the caller clears controlled ones).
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

  const isTypeText =
    type === "text with spaces" || type === "text without spaces";
  const inputType =
    type === "password"
      ? showPassword
        ? "text"
        : "password"
      : isTypeText
        ? "text"
        : type === "phone"
          ? "tel"
          : type;

  return (
    <div className={classes} style={styleVars}>
      <div className={styles.field}>
        {/* The left icon stays visible on focus OR with a typed value;
            it disappears only when the field is empty and unfocused. With a value,
            the label is already floated (no overlap with the icon). */}
        {labelFloated && leftIcon && (
          <span className={styles.icon_left}>{leftIcon}</span>
        )}

        <input
          id={id}
          type={inputType}
          name={fieldKey}
          className={styles.input_field}
          placeholder={resolvedPlaceholder}
          value={value}
          disabled={disabled}
          maxLength={maxLength}
          inputMode={TYPE_INPUT_MODES[type]}
          aria-invalid={hasError}
          aria-describedby={supportElement ? feedbackId : undefined}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            markFieldTouched?.(fieldKey);
            setIsFocused(false);
          }}
          onChange={handleInputChange}
        />

        {label && (
          <label
            htmlFor={id}
            className={`${styles.label} ${labelFloated ? styles.label_floated : ""}`}
          >
            {label}
          </label>
        )}

        {/* Right slot (M3): error > password toggle > clear. */}
        {hasError ? (
          <span className={`${styles.icon_right} ${styles.error_icon}`}>
            <ErrorIcon size={20} />
          </span>
        ) : type === "password" ? (
          <button
            type="button"
            className={styles.icon_right}
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((v) => !v)}
          >
            {showPassword ? (
              <EyeOpenIcon size={20} />
            ) : (
              <EyeCloseIcon size={19} />
            )}
          </button>
        ) : (
          value.length > 0 && (
            <button
              type="button"
              className={styles.icon_right}
              aria-label="Clear field"
              // Prevents the button from stealing focus on click: the input
              // would lose focus (label returns, error may appear) and nothing
              // would stay selected after clearing.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setValue("")}
            >
              <CircleCloseIcon size={20} />
            </button>
          )
        )}
      </div>
      {supportElement}
    </div>
  );
};
