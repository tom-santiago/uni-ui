import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  Text as RNText,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import type { ColorNamesTypes, DimensionProps } from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";
import { useFormContext } from "../../contexts/FormContext";
import { isValidEmail, isValidPhone } from "../../utils/validate";
import {
  handleChangeDate,
  isValidDate,
  type DateFormat,
} from "../../utils/date";
import { handleChangePhone } from "../../utils/phone";
import { handleChangeEmail } from "../../utils/email";
import { handleChangeText } from "../../utils/text";
import { handleChangeNumber } from "../../utils/number";
import { handleChangePassword } from "../../utils/password";
import {
  CircleCloseIcon,
  ErrorIcon,
  EyeCloseIcon,
  EyeOpenIcon,
} from "../../icons";

export type TextFieldVariant = "filled" | "outlined";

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

export type { DateFormat };

/** Support slot: field helper and error message (parity with web). */
export interface TextFieldFeedback {
  helper?: string;
  error?: string;
}

/**
 * Default error messages per type (same as web — UX: the user knows what
 * to fix). Without a message here, `DEFAULT_ERROR_TEXT` applies.
 */
const TYPE_ERROR_MESSAGES: Partial<Record<TextFieldType, string>> = {
  email: "Invalid email",
  phone: "Invalid phone: use area code + 9 digits",
  date: "Invalid date for the selected format",
};

/** Format hints per type (default placeholder when the user does not provide one). */
const TYPE_PLACEHOLDER_HINTS: Partial<Record<TextFieldType, string>> = {
  email: "name@example.com",
  phone: "(12) 3456-7890",
  url: "https://example.com",
};

/** `keyboardType` per type — native equivalent of web `inputMode`. */
const TYPE_KEYBOARD_TYPES: Partial<
  Record<TextFieldType, NonNullable<TextInputProps["keyboardType"]>>
> = {
  phone: "phone-pad",
  email: "email-address",
  number: "numeric",
  url: "url",
  // `search` has no analogue in RN's `KeyboardTypeOptions`: default keyboard.
  date: "number-pad",
  time: "numbers-and-punctuation",
};

const DEFAULT_ERROR_TEXT = "Error";

/** Base height of each line in `multiline` mode (approximation of web `rows`). */
const LINE_HEIGHT = 24;

export interface TextFieldProps {
  /** Visual variant. Default: `"filled"`. */
  variant?: TextFieldVariant;
  /** Field dimensions (numbers = px only in RN). */
  dimension?: DimensionProps;
  disabled?: boolean;
  /**
   * Field label. On web a label floats on focus/fill; in RN the
   * approximation is rendering it above the field in small text.
   */
  label?: string;
/**
   * Field key inside the `Form` (`values`). When omitted, falls back to
   * `label`. Without either, the field operates in isolation (web uses
   * the DOM's `useId` as a last fallback — unproductive in RN).
   */
  name?: string;
/**
   * Required field: takes part in the `Form` aggregation — when empty it
   * blocks submit and reveals the error after the submit attempt.
   */
  required?: boolean;
/**
   * Field validator: receives the current value and returns an error
   * message (`string`) or `undefined` (valid). Shown on blur or on submit
   * attempt; takes part in the Form's error aggregation.
   */
  validate?: (value: string) => string | undefined;
  /** Accent color token of the `filled` variant (M3 bg/contrast pair). */
  color?: ColorNamesTypes;
  /** Icon shown on the left (same slot as web; RN has no native decorators). */
  leftIcon?: React.ReactNode;
  /** Icon shown on the right (yields to clear/eye toggle when applicable). */
  rightIcon?: React.ReactNode;
  placeholder?: string;
  type?: TextFieldType;
  /** Support messages: error takes priority over the helper. */
  feedback?: TextFieldFeedback;
  /** Mask/validation format of the `date` type. Default: `"DD/MM/YYYY"`. */
  dateFormat?: DateFormat;
  /** Shows `value.length` (or `current/max`) in the support slot. */
  characterCount?: boolean;
  /** Limits the field input. */
  maxLength?: number;
  /** Allows multiple lines of text. */
  multiline?: boolean;
  /** Number of lines when `multiline` is active. Default: 2. */
  rows?: number;
/**
   * Field value. When provided, the field becomes controlled; when
   * omitted, control is internal (initial value: Form's `defaultValues`
   * or `defaultValue`).
   */
  value?: string;
  /** Initial value of the uncontrolled field. */
  defaultValue?: string;
  /** Called on every value change (after type mask/validator). */
  onChange?: (value: string) => void;
  /** Called on field blur. */
  onBlur?: () => void;
  /** Focuses the field on mount. */
  autoFocus?: boolean;
  /** Read-only (allows focus/selection; `disabled` blocks everything). */
  readOnly?: boolean;
}

/**
 * TextField — Material 3 text field for React Native.
 *
 * Port of web `packages/react/src/components/TextField`: same set of
 * types/masks/validation and the same `FormContext` integration
 * (value/validity/error registration, display gated on
 * `submitAttempted`/focus, and reset via `resetToken`).
 *
 * Deviations from web (documented port decisions):
 * - **Label**: no M3 floating animation — the label is rendered above
 *   the field in small text (static approximation).
 * - **Variants**: `filled` = tonal background (surfaceContainerHighest) +
 *   bottom border; `outlined` = 1px border with rounded corners; the
 *   error state paints border and text with the theme `error` color.
 * - **Dropped props** (DOM-only): `className`, HTML attributes and the
 *   selection mode (`options`, `clearable`, `menuPosition`, `shadow` —
 *   DOM-specific dropdown). No `size`/`dense`: intrinsic `TextInput` height.
 * - **Keyboard**: web's `inputMode` becomes `keyboardType` per type
 *   (email→email-address, number→numeric, phone→phone-pad); `password`
 *   uses `secureTextEntry` (+ visibility toggle like on web).
 * - **Decorator slots**: `leftIcon`/`rightIcon` (analogues of M3
 *   startDecorator/endDecorator, which on web are `leftIcon` + a right
 *   slot).
 */
export const TextField: React.FC<TextFieldProps> = ({
  variant = "filled",
  label,
  name,
  required = false,
  validate,
  dimension,
  color,
  disabled = false,
  type = "text with spaces",
  leftIcon,
  rightIcon,
  placeholder,
  feedback,
  dateFormat,
  characterCount = false,
  maxLength,
  multiline = false,
  rows = 2,
  value: controlledValue,
  defaultValue,
  onChange,
  onBlur,
  autoFocus,
  readOnly = false,
}) => {
  const themeContext = useThemeOptional();
  const theme = themeContext?.theme;
  const formContext = useFormContext();

  // Stable field key in the Form: explicit `name` > label.
  const fieldKey = name ?? label ?? null;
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

  // Controlled/uncontrolled: without `value`, state is internal (React
  // convention). The initial value comes from the Form's `defaultValues`
  // or from `defaultValue`.
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState(() => {
    const initial = fieldKey != null ? defaultValues?.[fieldKey] : undefined;
    if (initial != null) return String(initial);
    return defaultValue ?? "";
  });
  const value = isControlled ? controlledValue : internalValue;

  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ── Validation ───────────────────────────────────────────────────────
  // Format invalidity is raw (independent of focus); display follows the
  // web rule: own error yields space on focus, required/cross persist
  // and "Required field" only appears after a submit attempt.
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
  // Empty required: the message only appears on the submit attempt (M3:
  // never "fight" before interaction), regardless of focus.
  const requiredMessage =
    required && value.length === 0 && submitAttempted
      ? (feedback?.error ?? "Required field")
      : undefined;
  // Cross-field validation (the Form's `validate` prop): shown after a
  // blocked submit — the error points to ANOTHER field, so it does not
  // disappear on focus here.
  const crossMessage =
    fieldKey != null && submitAttempted ? crossErrors?.[fieldKey] : undefined;
  // The field's own message yields space while focused (the user is
  // fixing it); required/cross persist — they explain the block.
  const ownMessage = validateMessage ?? formatMessage;
  const displayMessage =
    crossMessage ??
    (!isFocused ? (ownMessage ?? requiredMessage) : requiredMessage);
  const hasError = displayMessage !== undefined;

  // ── Value/masks (controlled or internal + onChange always notified) ──
  const setValue = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  // Wrapper for the RN signature (`onChangeText` delivers plain text —
  // no HTML synthetic input event like on web).
  const handleTextChange = (text: string) => {
    switch (type) {
      case "phone":
        handleChangePhone({ text, setValue });
        break;
      case "email":
        handleChangeEmail({ text, setValue });
        break;
      case "date":
        handleChangeDate({ text, setValue, format: dateFormat });
        break;
      case "text with spaces":
        handleChangeText({ text, setValue, isAllowSpaces: true });
        break;
      case "text without spaces":
        handleChangeText({ text, setValue, isAllowSpaces: false });
        break;
      case "number":
        handleChangeNumber({ text, setValue });
        break;
      case "password":
        handleChangePassword({ text, setValue });
        break;
      // time, url, search and plain text: direct value.
      default:
        setValue(text);
    }
  };

  // ── Theme colors (M3) ────────────────────────────────────────────────
  // Neutral fallbacks when there is no ThemeProvider (the field works
  // in isolation, like on web via CSS tokens).
  const palette = useMemo(() => {
    const tokens = theme ?? {};
    return {
      onSurface: resolveThemeColor(tokens, "on-surface") ?? LIGHT.onSurface,
      variantFg: resolveThemeColor(tokens, "on-surface-variant") ?? LIGHT.onSurfaceVariant,
      outline: resolveThemeColor(tokens, "outline") ?? LIGHT.outline,
      primary: resolveThemeColor(tokens, "primary") ?? LIGHT.primary,
      error: resolveThemeColor(tokens, "error") ?? LIGHT.error,
      surfaceContainerHighest:
        resolveThemeColor(tokens, "surface-container-highest") ?? LIGHT.surfaceContainerHighest,
    };
  }, [theme]);

  // `filled`: tonal background — contrast pair of the `color` token or
  // surfaceContainerHighest (M3 default) when there is no color.
  const colorPair = useMemo(
    () => (color ? resolveThemeColorPair(theme ?? {}, color) : null),
    [color, theme],
  );
  // Disabled (mirrors web rules): surface-container-highest background,
  // outline text, outline-variant border.
  const disabledPalette = {
    outlineVariant: resolveThemeColor(theme ?? {}, "outline-variant") ?? LIGHT.outlineVariant,
  };
  const fieldBackground = disabled
    ? palette.surfaceContainerHighest
    : variant === "filled"
      ? (colorPair?.bg ?? palette.surfaceContainerHighest)
      : "transparent";
  // With a color pair, text/icons consume the pair's fg (like on web).
  const contentColor = colorPair ? colorPair.fg : palette.onSurface;

  const borderColor = disabled
    ? disabledPalette.outlineVariant
    : hasError
      ? palette.error
      : isFocused
        ? palette.primary
        : palette.outline;

  // ── Support slot (M3): error > character count > helper ────────────────
  const supportText = hasError
    ? (displayMessage ?? DEFAULT_ERROR_TEXT)
    : characterCount
      ? maxLength != null
        ? `${value.length}/${maxLength}`
        : String(value.length)
      : feedback?.helper;
  const supportColor = hasError ? palette.error : palette.variantFg;

  // ── Form integrity: value, validity, error and reset ─────────────────
  // Live value in the Form: notified on every input change.
  useEffect(() => {
    if (fieldKey == null) return;
    setFieldValue?.(fieldKey, value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, value]);

  // Validity (raw, without a focus gate): only `required` fields take
  // part in the Form aggregation; the others never block submit.
  const isFieldValid =
    value.length > 0 &&
    !validateMessage &&
    !isPhoneInvalid &&
    !isEmailInvalid &&
    !isDateInvalid;
  useEffect(() => {
    if (fieldKey == null || !required) return;
    setFieldValidity?.(fieldKey, isFieldValid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, required, isFieldValid]);

  // The field's own error message (validator/type): feeds the "validate
  // all" on the submit attempt and the context's `errors`.
  useEffect(() => {
    if (fieldKey == null) return;
    setError?.(fieldKey, validateMessage ?? formatMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, validateMessage, formatMessage]);

  // Cleanup on unmount: the field leaves the aggregation and error registry.
  useEffect(
    () => () => {
      if (fieldKey == null) return;
      if (required) setFieldValidity?.(fieldKey, true);
      setError?.(fieldKey, undefined);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    // Single capture: cleans exactly this instance's registration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Form `reset()`: fields with internal state go back to the initial
  // value (uncontrolled value) when the token changes.
  const firstResetRun = useRef(true);
  useEffect(() => {
    if (firstResetRun.current) {
      firstResetRun.current = false;
      return;
    }
    if (!isControlled) {
      const initial =
        fieldKey != null ? defaultValues?.[fieldKey] : undefined;
      setInternalValue(initial != null ? String(initial) : (defaultValue ?? ""));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetToken]);

  // Keyboard per type (RN equivalent of web's `inputMode`). Password
  // gets the default keyboard — `secureTextEntry` handles masking.
  const isPassword = type === "password";
  const keyboardType = isPassword ? undefined : TYPE_KEYBOARD_TYPES[type];
  const effectivePlaceholder =
    placeholder ?? TYPE_PLACEHOLDER_HINTS[type] ?? label;

  // Field container height: `multiline` derives from `rows`; otherwise
  // the M3 minimum (56) applies, adjustable via `dimension.height`.
  const fieldHeight: number | undefined = multiline
    ? rows * LINE_HEIGHT + 16
    : dimension?.height != null && typeof dimension.height === "number"
      ? dimension.height
      : undefined;

  const fieldStyle: StyleProp<ViewStyle> = [
    styles.field,
    { backgroundColor: fieldBackground, borderColor },
    variant === "filled" && styles.field_filled,
    variant === "outlined" && styles.field_outlined,
    fieldHeight != null && { minHeight: fieldHeight },
  ];

  return (
    <View
      style={[
        styles.container,
        dimension?.width != null &&
          typeof dimension.width === "number" && { width: dimension.width },
        dimension?.maxWidth != null &&
          typeof dimension.maxWidth === "number" && {
            maxWidth: dimension.maxWidth,
          },
      ]}
    >
      {label ? (
        <RNText
          style={[
            styles.label,
            { color: hasError ? palette.error : palette.variantFg },
          ]}
        >
          {label}
        </RNText>
      ) : null}
      <View style={fieldStyle}>
        {leftIcon ? (
          <View style={styles.iconLeft}>{leftIcon}</View>
        ) : null}
        <TextInput
          style={[
            styles.input,
            {
              color: disabled ? palette.outline : contentColor,
              height: multiline ? undefined : (fieldHeight ?? 40),
              textAlignVertical: multiline ? "top" : "center",
            },
          ]}
          value={value}
          onChangeText={handleTextChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            if (fieldKey != null) markFieldTouched?.(fieldKey);
            setIsFocused(false);
            onBlur?.();
          }}
          placeholder={effectivePlaceholder}
          placeholderTextColor={palette.variantFg}
          editable={!disabled && !readOnly}
          autoFocus={autoFocus}
          multiline={multiline}
          maxLength={maxLength}
          secureTextEntry={isPassword && !showPassword}
          keyboardType={keyboardType}
        />
        {/* Right slot (M3): error > password toggle > clear > rightIcon. */}
        {hasError ? (
          <View style={styles.iconRight}>
            <ErrorIcon size={20} color={palette.error} title="Validation error" />
          </View>
        ) : isPassword && !disabled && !readOnly ? (
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? "Hide password" : "Show password"}
            style={styles.iconRight}
          >
            {showPassword ? (
              <EyeOpenIcon size={20} color={palette.variantFg} />
            ) : (
              <EyeCloseIcon size={19} color={palette.variantFg} />
            )}
          </Pressable>
        ) : value.length > 0 && !disabled && !readOnly ? (
          <Pressable
            onPress={() => setValue("")}
            accessibilityRole="button"
            accessibilityLabel="Clear field"
            style={styles.iconRight}
          >
            <CircleCloseIcon size={20} color={palette.variantFg} />
          </Pressable>
        ) : rightIcon && !disabled ? (
          <View style={styles.iconRight}>{rightIcon}</View>
        ) : null}
      </View>
      {supportText ? (
        <RNText
          style={[styles.support, { color: supportColor }]}
          accessibilityLiveRegion="polite"
        >
          {supportText}
        </RNText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 16,
  },
  field: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    minHeight: 56,
    borderWidth: 0,
    borderBottomWidth: 2,
  },
  // Filled: focus indicator on the bottom border + rounded top corners.
  field_filled: {
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  // Outlined: full 1px border with rounded corners.
  field_outlined: {
    borderWidth: 1,
    borderRadius: 4,
  },
  // Disabled colors are resolved per field (bg/border/text) — no style entry.
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
  iconLeft: {
    paddingRight: 8,
    justifyContent: "center",
  },
  iconRight: {
    paddingLeft: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  support: {
    fontSize: 12,
    paddingHorizontal: 16,
  },
});