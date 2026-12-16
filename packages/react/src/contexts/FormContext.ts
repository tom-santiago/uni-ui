import { createContext, useContext } from "react";

/**
 * Value types accepted by a form field. The library's native fields
 * (TextField/SelectField) report `string`; custom controls
 * (e.g. a CheckBox integrated via `useFormContext`) may report
 * `boolean`/`number`. Keeps the map platform-agnostic — portable
 * to React Native.
 */
export type FormFieldValue = string | boolean | number;

/**
 * Form values — string keys (the field's `name`) and scalar values.
 * No container types (array/nested object) on purpose: scalars cover the
 * library's UI fields and stay portable to RN.
 */
export type FormValues = Record<string, FormFieldValue>;

/**
 * Per-field error messages. `undefined` = field has no error. Used both
 * when fields register errors (`setError`) and in validator results
 * (per-field and cross-field), returned in `errors`.
 */
export type FormFieldErrors = Record<string, string | undefined>;

/**
 * **Cross-field** validator: receives the values snapshot and returns
 * per-field error messages (`{}`/`undefined` values = all good). This is
 * the cross-validation mechanism — the classic case is password confirmation:
 *
 * ```tsx
 * validate={(v) =>
 *   v.password !== v.confirmPassword ? { confirmPassword: "Passwords do not match" } : {}
 * }
 * ```
 */
export type FormCrossValidator = (values: FormValues) => FormFieldErrors;

export interface FormContextProps {
  /** Values snapshot, updated on every field change. */
  values: FormValues;
  /** Initial values provided in `defaultValues` (normalized). */
  defaultValues: FormValues;
  /**
   * Registers a field value. Call from any control inside a
   * `Form` (web or RN): fields notify the Form via this function.
   */
  setFieldValue: (name: string, value: FormFieldValue) => void;
  /**
   * Registers a field's validity. Only **required** fields
   * count toward the aggregate; optional fields don't block submit.
   */
  setFieldValidity: (name: string, isValid: boolean) => void;
  /**
   * Registers the **field's own** error message (format, the field's
   * `validate` validator, empty required field). `undefined` clears the error.
   */
  setError: (name: string, message: string | undefined) => void;
  /** Marks the field as touched (called on blur) — feeds `touched`. */
  markFieldTouched: (name: string) => void;
  /** true when there is at least one required field and all passed. */
  isValid: boolean;
  /** Current error messages (fields + cross-field validator). */
  errors: FormFieldErrors;
  /**
   * Only cross-field validator errors (`Form validate`) — fields use
   * this separate key to display the cross-field message without
   * registration lag.
   */
  crossErrors: FormFieldErrors;
  /** true after a blocked submit attempt (fields reveal errors). */
  submitAttempted: boolean;
  /** true after at least one successful submit. */
  isSubmitted: boolean;
  /** Number of submit attempts (valid or not). */
  submitCount: number;
  /** true when any value differs from `defaultValues` (or from empty). */
  isDirty: boolean;
  /** Fields that received focus/interaction (blur). */
  touched: Record<string, boolean>;
  /**
   * Incremented on every Form `reset()`. Fields (web or RN) watch this
   * token and clear their own internal state when it changes — this is
   * the imperative reset mechanism without coupling Form and fields.
   */
  resetToken: number;
}

export const FormContext = createContext<FormContextProps | null>(null);

export const useFormContext = () => useContext(FormContext);
