import { createContext, useContext } from "react";

/**
 * Value types accepted by a form field. Native lib fields (TextField)
 * report `string`; custom controls (e.g. a CheckBox wired via
 * `useFormContext`) may report `boolean`/`number`. Keeps the map
 * platform-agnostic — parity with the web FormContext.
 */
export type FormFieldValue = string | boolean | number;

/**
 * Form values — string keys (the field's `name`) and scalar values. No
 * container types (array/nested object) on purpose: scalars cover the
 * lib's UI fields.
 */

export type FormValues = Record<string, FormFieldValue>;

/**
 * Error messages per field. `undefined` = field without error. Used both
 * for registration done by fields (`setError`) and for validator results
 * (per-field and cross-field), returned in `errors`.
 */
export type FormFieldErrors = Record<string, string | undefined>;

/**
 * **Cross-field** validator: receives the values snapshot and returns
 * per-field error messages (`{}`/`undefined` values = all good). This is
 * the cross-validation mechanism — the classic case is password
 * confirmation:
 *
 * ```tsx
 * validate={(v) =>
 *   v.password !== v.confirmation
 *     ? { confirmation: "Passwords do not match" }
 *     : {}
 * }
 * ```
 */
export type FormCrossValidator = (values: FormValues) => FormFieldErrors;

export interface FormContextProps {
  /** Snapshot of the values, updated on every field change. */
  values: FormValues;
  /** Initial values given in `defaultValues` (normalized). */
  defaultValues: FormValues;
  /**
   * Registers a field's value. Call from any control inside a `Form`:
   * fields notify the Form through this function.
   */
  setFieldValue: (name: string, value: FormFieldValue) => void;
  /**
   * Registers a field's validity. Only **required** fields count toward
   * the aggregate; optional fields never block submit.
   */
  setFieldValidity: (name: string, isValid: boolean) => void;
  /**
   * Registers the error message **of the field itself** (format, the
   * field's `validate` validator, empty required). `undefined` removes
   * the error.
   */
  setError: (name: string, message: string | undefined) => void;
  /** Marks the field as touched (called on blur) — feeds `touched`. */
  markFieldTouched: (name: string) => void;
  /** true when there is at least one required field and all passed. */
  isValid: boolean;
  /** Current error messages (fields + cross-field validator). */
  errors: FormFieldErrors;
  /**
   * Only the cross-field validator's errors (`Form validate`) — fields
   * use this separate key to show the cross message without registration
   * lag.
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
  /** Fields that have received focus/interaction (blur). */
  touched: Record<string, boolean>;
  /**
   * Incremented on every Form `reset()`. Fields watch this token and
   * clear their own internal state when it changes — the imperative
   * reset mechanism, with no coupling between Form and fields.
   */
  resetToken: number;
}

export const FormContext = createContext<FormContextProps | null>(null);

export const useFormContext = () => useContext(FormContext);
