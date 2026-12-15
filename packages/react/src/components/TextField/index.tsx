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
 * Altura do campo (M3): padrão 56px; `dense` usa 40px (filled) e
 * 48px (outlined). `dimension.height` tem prioridade sobre o padrão.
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
 * Mensagens de erro padrão por tipo (UX: o usuário sabe o que corrigir).
 * Exibidas no blur — Material Design recomenda validar após a interação,
 * não durante a digitação. Sem mensagem aqui, vale DEFAULT_ERROR_TEXT.
 */
const TYPE_ERROR_MESSAGES: Partial<Record<TextFieldType, string>> = {
  email: "E-mail inválido",
  phone: "Telefone inválido: use DDD + 9 dígitos",
  date: "Data inválida para o formato selecionado",
};

/**
 * Dicas de formato por tipo (UX: guiar antes do erro). Usadas como
 * placeholder quando o usuário não fornece um — visíveis apenas com o
 * campo em foco e vazio, nunca competindo com o label.
 */
const TYPE_PLACEHOLDER_HINTS: Partial<Record<TextFieldType, string>> = {
  email: "nome@exemplo.com",
  phone: "(12) 3456-7890",
  url: "https://exemplo.com",
};

/** inputMode por tipo (teclado correto no mobile — M3 recommends constraints). */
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

/** Opção exibida no menu de seleção (modo `options`). */
export interface TextFieldOption {
  /** Valor retornado em `onChange`. */
  value: string;
  /** Texto exibido no menu. */
  label: string;
}

export interface TextFieldProps {
  variant?: TextFieldVariant;
  dimension?: DimensionProps;
  /** Altura M3 do campo: `dense` reduz para 40/48px. */
  size?: TextFieldSize;
  disabled?: boolean;
  label?: string;
  /**
   * Chave do campo dentro do `Form` (`values`/`FormData`). Omitida, cai no
   * `label`. Prefira `name`: labels são texto livre e podem colidir entre
   * seções diferentes do formulário.
   */
  name?: string;
  /**
   * Campo obrigatório: passa a participar da agregação do `Form` — vazio,
   * bloqueia o submit (botão `type="submit"` dentro do Form fica
   * automaticamente desabilitado) e não entra em `values` como válido.
   */
  required?: boolean;
  /**
   * Validador customizado do campo: recebe o valor atual e retorna uma
   * mensagem de erro (`string`) ou `undefined` (válido). Exibida no blur
   * ou na tentativa de submit; participa da agregação de erros do Form.
   * Complementa a validação de `required`/tipo.
   */
  validate?: (value: string) => string | undefined;
  color?: ColorNamesTypes;
  /**
   * Ícone exibido à esquerda: visível enquanto o campo está em foco ou
   * possui valor digitado; some quando vazio e sem foco.
   */
  leftIcon?: React.ReactNode;
  placeholder?: string;
  type?: TextFieldType;
  className?: string;
  feedback?: TextFieldFeedback;
  dateFormat?: DateFormat;
  /**
   * Contador de caracteres (suporte M3), exibido no slot de texto de
   * apoio. Com `maxLength`, mostra `atual/máximo`.
   */
  characterCount?: boolean;
  /** Limita a digitação do campo. */
  maxLength?: number;
  /**
   * Modo seleção: quando informado, o campo vira um dropdown e o clique
   * abre um menu com as opções para selecionar.
   */
  options?: TextFieldOption[];
  /**
   * Valor do campo. Informado, o campo vira controlado nos dois modos
   * (texto e seleção); omitido, o controle é interno.
   */
  value?: string;
  /** Chamado a cada mudança de valor (texto) ou ao escolher/limpar (seleção). */
  onChange?: (value: string) => void;
  /**
   * Modo seleção: exibe um botão de limpar (X) quando há seleção.
   * Padrão: true.
   */
  clearable?: boolean;
  /**
   * Sombra do menu de opções (modo seleção).
   * Segue a mesma Convenção dos demais componentes (`ShadowProps | string`).
   */
  shadow?: ShadowProps | string;
  /**
   * Posição do menu de opções em relação ao campo (modo seleção):
   * `"bottom"` (padrão), `"top"`, `"left"` ou `"right"`.
   */
  menuPosition?: import("./SelectField").SelectFieldMenuPosition;
}

const DEFAULT_ERROR_TEXT = "Error";

/**
 * TextField — text field Material 3.
 * - Sem `options`: input de texto (máscaras, validação, senha, etc.).
 * - Com `options`: dropdown/combobox (modo seleção), extraído para
 *   `SelectField` para manter o componente principal enxuto.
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

  // Chave estável do campo no Form: `name` explícito > label > id gerado.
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

  // Controlled/uncontrolled: sem `value`, o estado é interno (padrão React).
  // O valor inicial (quando não controlado) vem de `defaultValues` do Form.
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState(() => {
    const initial = defaultValues?.[fieldKey];
    return initial != null ? String(initial) : "";
  });
  const value = isControlled ? controlledValue : internalValue;
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // M3 text field: métricas intrínsecas (56px padrão; 40/48px em `dense`),
  // sem escala de spacing externa.
  const isDense = size === "dense";
  const defaultHeight =
    variant === "outlined" ? (isDense ? 48 : 56) : isDense ? 40 : 56;

  // ── Validação ──────────────────────────────────────────────────────────
  // Invalidade de formato é crua (independe de foco): o registro no Form e
  // a exibição seguem regras separadas. Padrão Material: prevenir (máscaras)
  // > reportar (erro no blur), nunca durante a digitação.
  const isPhoneInvalid =
    type === "phone" && value.length > 0 && !isValidPhone(value);
  const isEmailInvalid =
    type === "email" && value.length > 0 && !isValidEmail(value);
  const isDateInvalid =
    type === "date" &&
    value.length > 0 &&
    !isValidDate({ date: value, format: dateFormat });

  // Validador customizado do campo: mensagem = inválido, `undefined` = ok.
  const validateMessage = validate?.(value);
  const formatMessage =
    isPhoneInvalid || isEmailInvalid || isDateInvalid
      ? (feedback?.error ?? TYPE_ERROR_MESSAGES[type] ?? DEFAULT_ERROR_TEXT)
      : undefined;
  // Obrigatório vazio: a mensagem só aparece na tentativa de submit (M3:
  // nunca "brigar" antes da interação), independente de foco.
  const requiredMessage =
    required && value.length === 0 && submitAttempted
      ? (feedback?.error ?? "Campo obrigatório")
      : undefined;
  // Validação entre campos (prop `validate` do Form): exibida após submit
  // bloqueado — o erro indica OUTRO campo, então não some com o foco aqui.
  const crossMessage = submitAttempted ? crossErrors?.[fieldKey] : undefined;
  // A mensagem própria do campo cede espaço enquanto em foco (o usuário
  // está corrigindo); obrigatório/cruzada persistem — explicam o bloqueio.
  const ownMessage = validateMessage ?? formatMessage;
  const displayMessage =
    crossMessage ??
    (!isFocused ? (ownMessage ?? requiredMessage) : requiredMessage);
  const hasError = displayMessage !== undefined;

  // Padrão do projeto (Button): dimension e cor resolvidos em estilo inline.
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

  // M3: label flutua ao focar/preencher; placeholder só aparece com o
  // label flutuado e campo vazio (label e placeholder nunca simultâneos).
  // UX: sem placeholder do usuário, usa a dica de formato do tipo.
  const labelFloated = isFocused || value.length > 0;
  const effectivePlaceholder = placeholder ?? TYPE_PLACEHOLDER_HINTS[type];
  const resolvedPlaceholder = label
    ? labelFloated && !value
      ? effectivePlaceholder
      : " "
    : effectivePlaceholder;

  // ── Valor/máscaras (controlled ou interno + onChange sempre notificado) ─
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
      // time, url, search e texto simples: valor direto.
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

  // ── Slot de apoio (M3): erro > contador de caracteres > helper ─────────
  // UX: mensagem específica por tipo (o que o usuário deve corrigir).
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

  // ── Integridade no formulário: valor, validade, erro e reset ───────────
  // Valor vivo no Form: notificado a cada mudança do input (o contexto
  // lê via snapshot atualizado aqui; callbacks do contexto são estáveis).
  useEffect(() => {
    setFieldValue?.(fieldKey, value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, value]);
  // Validade (crua, sem gate de foco): só campos `required` participam da
  // agregação do Form; os demais nunca bloqueiam o submit.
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
  // Mensagem de erro do próprio campo (validador/tipo): alimenta o
  // "validar tudo" na tentativa de submit e o `errors` do contexto.
  useEffect(() => {
    setError?.(fieldKey, validateMessage ?? formatMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, validateMessage, formatMessage]);
  // Cleanup ao desmontar: o campo sai da agregação e do registro de erros.
  useEffect(
    () => () => {
      if (required) setFieldValidity?.(fieldKey, true);
      setError?.(fieldKey, undefined);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [],
  );
  // `reset()` do Form: campos com estado interno voltam ao valor inicial
  // de `defaultValues` quando o token muda (o caller limpa os controlados).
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
        {/* O ícone esquerdo fica visível em foco OU com valor digitado;
            some apenas quando o campo está vazio e sem foco. Com valor,
            o label já está flutuado (sem sobreposição com o ícone). */}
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

        {/* Slot direito (M3): erro > alternância de senha > limpar. */}
        {hasError ? (
          <span className={`${styles.icon_right} ${styles.error_icon}`}>
            <ErrorIcon size={20} />
          </span>
        ) : type === "password" ? (
          <button
            type="button"
            className={styles.icon_right}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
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
              aria-label="Limpar campo"
              // Impede que o botão roube o foco ao clicar: o input perde
              // o foco (label volta, erro pode aparecer) e nada fica
              // selecionado após limpar.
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
