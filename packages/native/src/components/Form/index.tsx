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

/** Normaliza `defaultValues` do usuário para o mapa interno de valores. */
const toFormValues = (defaults?: Partial<Record<string, FormFieldValue>>) =>
  Object.fromEntries(Object.entries(defaults ?? {})) as FormValues;

export interface FormProps<
  T extends FormValues = FormValues,
> {
  children: React.ReactNode;
  /** Espaço (px) entre os filhos (padrão: 16). */
  gap?: number;
  /**
   * Disparado no submit **apenas quando o formulário é válido** (todos os
   * campos `required` preenchidos, sem erro de formato e sem erro do
   * validador `validate`). Callback inline não causa re-render do Form
   * (é lido via ref internamente).
   */
  onChange?: (values: Partial<T>) => void;
  /**
   * Validador **entre campos**: recebe os valores e retorna mensagens de
   * erro por campo para bloquear o submit (ex.: confirmação de senha).
   */
  validate?: FormCrossValidator;
  /** Valores iniciais dos campos (`reset()` volta para eles). */
  defaultValues?: Partial<T>;
  /** Referência imperativa: `reset()` e `submit()` (padrão React 19). */
  ref?: React.Ref<FormRef>;
}

/** Métodos imperativos expostos pelo `ref` do Form. */
export interface FormRef {
  /** Restaura `defaultValues` e limpa erros/tocado (campos reiniciam). */
  reset: () => void;
  /** Envia o formulário programaticamente (mesmas guardas do submit). */
  submit: () => void;
}

/**
 * Form — contêiner de formulário: agrupamento, validação e submit.
 *
 * Port RN fiel da máquina de estados do web
 * (`packages/react/src/components/Form`): mesmos estados (`values`,
 * `fieldsValidity`, `fieldErrors`, `touched`, `resetToken`,
 * `submitCount`, `submitAttempted`, `isSubmitted`, `isDirty`), mesmas
 * derivações (`isValid`, `crossErrors`, `errors`, `isDirty`) e a mesma
 * gating de submit ("validate all on submit": tentativa bloqueada revela os
 * erros de todos os campos; submit válido dispara `onChange` e limpa o
 * marcador de tentativa).
 *
 * Diferença estrutural: sem tag `<form>`, o submit vira imperativo —
 * exponha `{ reset, submit }` via `ref` e chame `submit()` no `onPress` do
 * botão de envio (campo obrigatório inválido já derruba `isValid` no
 * contexto, permitindo consumir `isValid` via `useFormContext` para
 * desabilitar o botão).
 *
 * @example
 * ```tsx
 * const formRef = useRef<FormRef>(null);
 *
 * <Form
 *   ref={formRef}
 *   defaultValues={{ senha: "", confirmacao: "" }}
 *   validate={(v) =>
 *     v.senha !== v.confirmacao
 *       ? { confirmacao: "As senhas não conferem" }
 *       : {}
 *   }
 *   onChange={(values) => console.log(values.email)}
 * >
 *   <TextField name="email" label="E-mail" type="email" required />
 *   <Button label="Entrar" onPress={() => formRef.current?.submit()} />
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
  // Só campos obrigatórios participam da agregação de `isValid`.
  const [fieldsValidity, setFieldsValidity] = useState<Record<string, boolean>>({});
  // Mensagens de erro registradas pelos campos (formato/validate/required).
  const [fieldErrors, setFieldErrors] = useState<FormFieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [resetToken, setResetToken] = useState(0);
  const [submitCount, setSubmitCount] = useState(0);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Refs espelhando callbacks: props inline não alteram a identidade dos
  // handlers estáveis.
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

  // Erros entre campos (validação cruzada): recalculados a cada mudança de
  // valor — se o usuário corrige, a mensagem some na hora.
  const crossErrors = useMemo<FormFieldErrors>(() => {
    const result = validateRef.current?.(values);
    if (!result) return {};
    return Object.fromEntries(
      Object.entries(result).filter(([, msg]) => msg !== undefined),
    ) as FormFieldErrors;
  }, [values]);

  const errors = useMemo<FormFieldErrors>(() => {
    const merged: FormFieldErrors = { ...fieldErrors };
    // Erros entre campos têm prioridade sobre os do próprio campo.
    for (const [name, msg] of Object.entries(crossErrors)) {
      if (msg !== undefined) merged[name] = msg;
    }
    return merged;
  }, [fieldErrors, crossErrors]);

  // Algum valor difere do baseline (defaultValues) → formulário "sujo".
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

  // Ref espelhando os dados do submit para o handler ser estável.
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

  // Gating único do submit — compartilhado entre o `ref.submit()` e
  // qualquer gatilho futuro (o web recebe via `onSubmit` do `<form>`).
  const runSubmit = useCallback(() => {
    const data = submitDataRef.current;
    setSubmitCount((c) => c + 1);
    if (!data.isValid || data.hasErrors) {
      // Tentativa bloqueada: revela os erros de todos os campos (padrão
      // "validate all on submit" das libs de formulário).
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

// `forwardRef` perde a genericidade da função, então a assinatura é
// reafirmada no cast (o componente continua sendo genérico). O segundo
// parâmetro é opcional no tipo público: em React 19 `ref` chega via props
// (FormProps.ref), e uma assinatura exigindo dois argumentos quebra o
// uso como JSX genérico (TS2786).
export const Form = forwardRef(FormInner) as (<T extends FormValues = FormValues>(
  props: FormProps<T>,
  ref?: React.Ref<FormRef>,
) => React.ReactElement) & { displayName?: string };

const styles = StyleSheet.create({
  form: {
    width: "100%",
  },
});