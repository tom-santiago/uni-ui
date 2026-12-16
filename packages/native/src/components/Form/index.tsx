import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { StyleSheet, View } from "react-native";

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
> {
  children: React.ReactNode;
  /** Space (px) between children (default: 16). */
  gap?: number;
  /**
   * Fired on submit **only when the form is valid** (all `required`
   * fields filled, no format error, and no `validate` error). An inline
   * callback does not re-render the Form (read via ref internally).
   */
  onChange?: (values: Partial<T>) => void;
  /**
   * **Cross-field** validator: receives the values and returns per-field
   * error messages to block submit (e.g. password confirmation).
   */
  validate?: FormCrossValidator;
  /** Initial field values (`reset()` returns to them). */
  defaultValues?: Partial<T>;
  /** Imperative handle: `reset()` and `submit()` (React 19 pattern). */
  ref?: React.Ref<FormRef>;
}

/** Imperative methods exposed by the Form's `ref`. */
export interface FormRef {
  /** Restores `defaultValues` and clears errors/touched (fields restart). */
  reset: () => void;
  /** Submits the form programmatically (same guards as submit). */
  submit: () => void;
}

/**
 * Form — form container: grouping, validation, and submit.
 *
 * Faithful RN port of the web state machine
 * (`packages/react/src/components/Form`): same state (`values`,
 * `fieldsValidity`, `fieldErrors`, `touched`, `resetToken`,
 * `submitCount`, `submitAttempted`, `isSubmitted`, `isDirty`), same
 * derivations (`isValid`, `crossErrors`, `errors`, `isDirty`) and the
 * same submit gating ("validate all on submit": a blocked attempt reveals
 * the errors of all fields; a valid submit fires `onChange` and clears
 * the attempt flag).
 *
 * Structural difference: without a `<form>` tag, submit is imperative —
 * expose `{ reset, submit }` via `ref` and call `submit()` on the submit
 * button's `onPress` (an invalid required field already drops `isValid`
 * in the context, so consumers can read `isValid` via `useFormContext`
 * to disable the button).
 *
 * @example
 * ```tsx
 * const formRef = useRef<FormRef>(null);
 *
 * <Form
 *   ref={formRef}
 *   defaultValues={{ password: "", confirmation: "" }}
 *   validate={(v) =>
 *     v.password !== v.confirmation
 *       ? { confirmation: "Passwords do not match" }
 *       : {}
 *   }
 *   onChange={(values) => console.log(values.email)}
 * >
 *   <TextField name="email" label="Email" type="email" required />
 *   <Button label="Sign in" onPress={() => formRef.current?.submit()} />
 * </Form>
 * ```
 */
function FormInner<T extends FormValues = FormValues>(
  { children, gap = 16, onChange, validate, defaultValues }: FormProps<T>,
  ref: React.Ref<FormRef>,
) {
  const initialValues = useMemo(
    () => toFormValues(defaultValues),
    [defaultValues],
  );
  const [values, setValues] = useState<FormValues>(initialValues);
  // Only required fields participate in the `isValid` aggregation.
  const [fieldsValidity, setFieldsValidity] = useState<Record<string, boolean>>({});
  // Error messages registered by fields (format/validate/required).
  const [fieldErrors, setFieldErrors] = useState<FormFieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [resetToken, setResetToken] = useState(0);
  const [submitCount, setSubmitCount] = useState(0);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Refs mirroring callbacks: inline props do not change the identity
  // of the stable handlers.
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
  // change — once the user fixes it, the message disappears right away.
  const crossErrors = useMemo<FormFieldErrors>(() => {
    const result = validateRef.current?.(values);
    if (!result) return {};
    return Object.fromEntries(
      Object.entries(result).filter(([, msg]) => msg !== undefined),
    ) as FormFieldErrors;
  }, [values]);

  const errors = useMemo<FormFieldErrors>(() => {
    const merged: FormFieldErrors = { ...fieldErrors };
    // Cross-field errors take priority over the field's own errors.
    for (const [name, msg] of Object.entries(crossErrors)) {
      if (msg !== undefined) merged[name] = msg;
    }
    return merged;
  }, [fieldErrors, crossErrors]);

  // Any value differs from the baseline (defaultValues) → form is "dirty".
  const isDirty = useMemo(() => {
    const keys = new Set([
      ...Object.keys(values),
      ...Object.keys(initialValues),
    ]);
    for (const key of keys) {
      if (values[key] !== (initialValues[key] ?? "")) return true;
    }
    return false;
  }, [values, initialValues]);

  // Ref mirroring submit data so the handler stays stable.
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

  // Single submit gate — shared between `ref.submit()` and any future
  // trigger (the web one arrives via the `<form>` `onSubmit`).
  const runSubmit = useCallback(() => {
    const data = submitDataRef.current;
    setSubmitCount((c) => c + 1);
    if (!data.isValid || data.hasErrors) {
      // Blocked attempt: reveals the errors of all fields (the
      // "validate all on submit" pattern from form libraries).
      setSubmitAttempted(true);
      return;
    }
    setSubmitAttempted(false);
    setIsSubmitted(true);
    onChangeRef.current?.(data.values as Partial<T>);
  }, []);

  useImperativeHandle(ref, () => ({ reset, submit: runSubmit }), [
    reset,
    runSubmit,
  ]);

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
      <View style={[styles.form, { gap }]}>{children}</View>
    </FormContext.Provider>
  );
}

// `forwardRef` loses the function's generics, so the signature is
// reasserted in the cast (the component remains generic). The second
// parameter is optional in the public type: in React 19 `ref` arrives
// via props (FormProps.ref), and a signature requiring two arguments
// breaks generic JSX usage (TS2786).
export const Form = forwardRef(FormInner) as (<T extends FormValues = FormValues>(
  props: FormProps<T>,
  ref?: React.Ref<FormRef>,
) => React.ReactElement) & { displayName?: string };

const styles = StyleSheet.create({
  form: {
    width: "100%",
  },
});