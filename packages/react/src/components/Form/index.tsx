"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import styles from "./Form.module.css";
import { FormContext } from "../../contexts/FormContext";
import type {
  FormValues,
  FormFieldValue,
  FormFieldErrors,
  FormCrossValidator,
} from "../../contexts/FormContext";

/** Normalizes the user's `defaultValues` into the internal values map. */
const toFormValues = (defaults?: Partial<Record<string, FormFieldValue>>) =>
  Object.fromEntries(Object.entries(defaults ?? {})) as FormValues;

export interface FormProps<
  T extends FormValues = FormValues,
> extends Omit<
    React.FormHTMLAttributes<HTMLFormElement>,
    "onChange" | "children"
  > {
  children: React.ReactNode;
  className?: string;
  /** Space (px) between children (default: 16). */
  gap?: number;
  /**
   * Fired on submit **only when the form is valid** (all `required`
   * fields filled, no format error and no `validate` validator error).
   * An inline callback does not re-render the Form (it is read via an
   * internal ref).
   */
  onChange?: (values: Partial<T>) => void;
  /**
   * **Cross-field** validator: receives the values and returns per-field
   * error messages to block the submit (e.g. password confirmation).
   */
  validate?: FormCrossValidator;
  /** Initial field values (`reset()` returns to them). */
  defaultValues?: Partial<T>;
  /** Imperative ref: `reset()` and `submit()`. */
  ref?: React.Ref<FormRef>;
}

/** Imperative methods exposed by the Form's `ref`. */
export interface FormRef {
  /** Restores `defaultValues` and clears errors/touched (fields reset). */
  reset: () => void;
  /** Submits the form programmatically (same guards as submit). */
  submit: () => void;
}

/**
 * Form - form container: grouping, validation and submit.
 *
 * The concept is platform-agnostic (RN port = same provider, without the
 * `<form>` tag): fields register value/validity/error in the context;
 * submit only fires `onChange` with the valid form and already reveals
 * the errors of all fields (`submitAttempted`). In React Native, replicate
 * the body (context + state) and replace `<form>` with a submit host
 * component - the rest stays identical.
 *
 * @example
 * ```tsx
 * <Form
 *   defaultValues={{ password: "", confirmPassword: "" }}
 *   validate={(v) =>
 *     v.password !== v.confirmPassword
 *       ? { confirmPassword: "Passwords do not match" }
 *       : {}
 *   }
 *   onChange={(values) => console.log(values.email)}
 * >
 *   <TextField name="email" label="Email" type="email" required />
 *   <TextField name="password" label="Password" type="password" required
 *     validate={(v) => (v.length < 6 ? "Minimum 6 characters" : undefined)} />
 *   <TextField name="confirmPassword" label="Confirm password" type="password" required />
 *   <Button type="submit" label="Sign in" />
 * </Form>
 * ```
 */
function FormInner<T extends FormValues = FormValues>({
  children,
  className,
  gap = 16,
  onChange,
  validate,
  defaultValues,
  ref,
  ...rest
}: FormProps<T>) {
  const initialValues = useMemo(() => toFormValues(defaultValues), [defaultValues]);
  const [values, setValues] = useState<FormValues>(initialValues);
  // Only required fields participate in the `isValid` aggregation.
  const [fieldsValidity, setFieldsValidity] = useState<Record<string, boolean>>({});
  // Error messages registered by the fields (format/validate/required).
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [resetToken, setResetToken] = useState(0);
  const [submitCount, setSubmitCount] = useState(0);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const formElRef = useRef<HTMLFormElement>(null);

  // Refs mirroring callbacks: inline props do not change handler
  // identity (stable handlers on the <form> element).
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const validateRef = useRef(validate);
  validateRef.current = validate;

  const setFieldValue = useCallback((name: string, value: FormFieldValue) => {
    setValues((prev) => {
      if (prev[name] === value) return prev;
      return { ...prev, [name]: value };
    });
  }, []);

  const setFieldValidity = useCallback((name: string, isValid: boolean) => {
    setFieldsValidity((prev) => {
      if (prev[name] === isValid) return prev;
      return { ...prev, [name]: isValid };
    });
  }, []);

  const setError = useCallback((name: string, message: string | undefined) => {
    setFieldErrors((prev) => {
      if (prev[name] === message) return prev;
      const next = { ...prev };
      if (message === undefined) delete next[name];
      else next[name] = message;
      return next;
    });
  }, []);

  const markFieldTouched = useCallback((name: string) => {
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setFieldsValidity({});
    setFieldErrors({});
    setTouched({});
    setSubmitCount(0);
    setSubmitAttempted(false);
    setIsSubmitted(false);
    setResetToken((t) => t + 1);
  }, [initialValues]);

  const hasRequired = Object.keys(fieldsValidity).length > 0;
  const isValid = hasRequired && Object.values(fieldsValidity).every(Boolean);

  // Cross-field errors (cross validation): recomputed on every value
  // change - when the user fixes it, the message disappears immediately.
  const crossErrors = useMemo<Record<string, string | undefined>>(() => {
    const result = validateRef.current?.(values);
    if (!result) return {};
    return Object.fromEntries(
      Object.entries(result).filter(([, msg]) => msg !== undefined),
    ) as Record<string, string | undefined>;
  }, [values]);

  const errors = useMemo<FormFieldErrors>(() => {
    const merged: FormFieldErrors = { ...fieldErrors };
    // Cross-field errors take priority over the field's own errors.
    for (const [name, msg] of Object.entries(crossErrors)) {
      if (msg !== undefined) merged[name] = msg;
    }
    return merged;
  }, [fieldErrors, crossErrors]);

  // Some value differs from the baseline (defaultValues) -> form is "dirty".
  const isDirty = useMemo(() => {
    const keys = new Set([...Object.keys(values), ...Object.keys(initialValues)]);
    for (const key of keys) {
      if (values[key] !== (initialValues[key] ?? "")) return true;
    }
    return false;
  }, [values, initialValues]);

  // Ref mirroring the submit data so the handler stays stable.
  const submitDataRef = useRef({
    isValid,
    values,
    hasErrors: Object.keys(errors).length > 0,
  });
  submitDataRef.current = {
    isValid,
    values,
    hasErrors: Object.keys(errors).length > 0,
  };

  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Native validation is off (`noValidate`): validation belongs to the
    // library (TextField reports per-type errors on blur + `aria-invalid`)
    // and the aggregate of `required` fields decides the submit.
    const data = submitDataRef.current;
    setSubmitCount((c) => c + 1);
    if (!data.isValid || data.hasErrors) {
      // Blocked attempt: reveals the errors of all fields (the "validate
      // all on submit" pattern used by form libraries).
      setSubmitAttempted(true);
      return;
    }
    setSubmitAttempted(false);
    setIsSubmitted(true);
    onChangeRef.current?.(data.values as Partial<T>);
  }, []);

  const submit = useCallback(() => {
    formElRef.current?.requestSubmit();
  }, []);

  React.useImperativeHandle(ref, () => ({ reset, submit }), [reset, submit]);

  const contextValue = useMemo(
    () => ({
      setFieldValue,
      setFieldValidity,
      setError,
      markFieldTouched,
      isValid,
      errors,
      crossErrors,
      submitAttempted,
      isSubmitted,
      submitCount,
      isDirty,
      touched,
      resetToken,
      values,
      defaultValues: initialValues,
    }),
    [
      setFieldValue,
      setFieldValidity,
      setError,
      markFieldTouched,
      isValid,
      errors,
      crossErrors,
      submitAttempted,
      isSubmitted,
      submitCount,
      isDirty,
      touched,
      resetToken,
      values,
      initialValues,
    ],
  );

  return (
    <FormContext.Provider value={contextValue}>
      <form
        {...rest}
        ref={formElRef}
        onSubmit={handleSubmit}
        // Validation from the library, not the browser (see handleSubmit comment).
        noValidate
        className={`${styles.form} ${className ?? ""}`}
        style={{ "--form-gap": `${gap}px` } as React.CSSProperties}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
}

// `React.memo` loses the function's generics, so the signature is
// reasserted via the cast (the component stays memoized).
export const Form = React.memo(FormInner) as typeof FormInner;

