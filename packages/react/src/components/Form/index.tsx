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

/** Normaliza `defaultValues` do usuário para o mapa interno de valores. */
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
  /** Referência imperativa: `reset()` e `submit()`. */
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
 * O conceito é agnóstico de plataforma (port RN = mesmo provider, sem a tag
 * `<form>`): campos registram valor/validade/erro no contexto; o submit só
 * dispara `onChange` com o formulário válido e já revela os erros de todos
 * os campos (`submitAttempted`). Em React Native, replique o corpo
 * (context + estado) e troque o `<form>` por um componente host de submit
 * — o restante permanece idêntico.
 *
 * @example
 * ```tsx
 * <Form
 *   defaultValues={{ senha: "", confirmacao: "" }}
 *   validate={(v) =>
 *     v.senha !== v.confirmacao
 *       ? { confirmacao: "As senhas não conferem" }
 *       : {}
 *   }
 *   onChange={(values) => console.log(values.email)}
 * >
 *   <TextField name="email" label="E-mail" type="email" required />
 *   <TextField name="senha" label="Senha" type="password" required
 *     validate={(v) => (v.length < 6 ? "Mínimo 6 caracteres" : undefined)} />
 *   <TextField name="confirmacao" label="Confirmar senha" type="password" required />
 *   <Button type="submit" label="Entrar" />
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
  // Só campos obrigatórios participam da agregação de `isValid`.
  const [fieldsValidity, setFieldsValidity] = useState<Record<string, boolean>>({});
  // Mensagens de erro registradas pelos campos (formato/validate/required).
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [resetToken, setResetToken] = useState(0);
  const [submitCount, setSubmitCount] = useState(0);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const formElRef = useRef<HTMLFormElement>(null);

  // Refs espelhando callbacks: props inline não alteram a identidade dos
  // handlers (handlers estáveis no elemento <form>).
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
  const crossErrors = useMemo<Record<string, string | undefined>>(() => {
    const result = validateRef.current?.(values);
    if (!result) return {};
    return Object.fromEntries(
      Object.entries(result).filter(([, msg]) => msg !== undefined),
    ) as Record<string, string | undefined>;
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
    const keys = new Set([...Object.keys(values), ...Object.keys(initialValues)]);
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

  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Validação nativa fica desligada (`noValidate`): a validação é da lib
    // (TextField reporta erro por tipo em blur + `aria-invalid`) e o
    // agregado dos campos `required` decide o submit.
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
        // Validação da lib, não do browser (ver comentário em handleSubmit).
        noValidate
        className={`${styles.form} ${className ?? ""}`}
        style={{ "--form-gap": `${gap}px` } as React.CSSProperties}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
}

// `React.memo` perde a genericidade da função, então a assinatura é
// reafirmada no cast (o componente continua sendo memoizado).
export const Form = React.memo(FormInner) as typeof FormInner;

