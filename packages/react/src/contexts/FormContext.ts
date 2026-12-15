import { createContext, useContext } from "react";

/**
 * Tipos de valor aceitos por um campo de formulário. Campos nativos da
 * lib (TextField/SelectField) reportam `string`; controles customizados
 * (ex.: um CheckBox integrado via `useFormContext`) podem reportar
 * `boolean`/`number`. Mantém o mapa agnóstico de plataforma — portável
 * para React Native.
 */
export type FormFieldValue = string | boolean | number;

/**
 * Valores do formulário — chaves string (o `name` do campo) e valores
 * escalares. Sem tipos de container (array/objeto aninhado) de propósito:
 * o escalar cobre os campos de UI da lib e continua portável para RN.
 */
export type FormValues = Record<string, FormFieldValue>;

/**
 * Mensagens de erro por campo. `undefined` = campo sem erro. Usado tanto
 * no registro feito pelos campos (`setError`) quanto no resultado dos
 * validadores (por campo e entre campos), retornando em `errors`.
 */
export type FormFieldErrors = Record<string, string | undefined>;

/**
 * Validador **entre campos**: recebe o snapshot dos valores e retorna as
 * mensagens de erro por campo (`{}`/valores `undefined` = tudo ok). É o
 * mecanismo de validação cruzada — o caso clássico é confirmação de senha:
 *
 * ```tsx
 * validate={(v) =>
 *   v.senha !== v.confirmacao ? { confirmacao: "As senhas não conferem" } : {}
 * }
 * ```
 */
export type FormCrossValidator = (values: FormValues) => FormFieldErrors;

export interface FormContextProps {
  /** Snapshot dos valores, atualizado a cada alteração de campo. */
  values: FormValues;
  /** Valores iniciais informados em `defaultValues` (normalizados). */
  defaultValues: FormValues;
  /**
   * Registra o valor de um campo. Chame de qualquer controle dentro de um
   * `Form` (web ou RN): os campos notificam o Form via esta função.
   */
  setFieldValue: (name: string, value: FormFieldValue) => void;
  /**
   * Registra a validade de um campo. Só campos **obrigatórios** (`required`)
   * entram na agregação; campos opcionais não bloqueiam o submit.
   */
  setFieldValidity: (name: string, isValid: boolean) => void;
  /**
   * Registra a mensagem de erro **do próprio campo** (formato, validador
   * `validate` do campo, obrigatório vazio). `undefined` remove o erro.
   */
  setError: (name: string, message: string | undefined) => void;
  /** Marca o campo como tocado (chamado no blur) — alimenta `touched`. */
  markFieldTouched: (name: string) => void;
  /** true quando há ao menos um campo obrigatório e todos passaram. */
  isValid: boolean;
  /** Mensagens de erro vigentes (campos + validador entre campos). */
  errors: FormFieldErrors;
  /**
   * Somente os erros do validador entre campos (`Form validate`) — os
   * campos usam esta chave separada para exibir a mensagem cruzada sem
   * lag de registro.
   */
  crossErrors: FormFieldErrors;
  /** true após uma tentativa de submit bloqueada (campos revelam erros). */
  submitAttempted: boolean;
  /** true após pelo menos um submit bem-sucedido. */
  isSubmitted: boolean;
  /** Número de tentativas de submit (válidas ou não). */
  submitCount: number;
  /** true quando algum valor difere de `defaultValues` (ou do vazio). */
  isDirty: boolean;
  /** Campos que já receberam foco/interação (blur). */
  touched: Record<string, boolean>;
  /**
   * Incrementado a cada `reset()` do Form. Campos (web ou RN) observam este
   * token e limpam o próprio estado interno ao detectá-lo — é o mecanismo
   * de reset imperativo sem acoplamento entre Form e campos.
   */
  resetToken: number;
}

export const FormContext = createContext<FormContextProps | null>(null);

export const useFormContext = () => useContext(FormContext);
