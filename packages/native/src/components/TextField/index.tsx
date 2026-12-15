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

/** Slot de apoio: helper e mensagem de erro do campo (paridade com o web). */
export interface TextFieldFeedback {
  helper?: string;
  error?: string;
}

/**
 * Mensagens de erro padrão por tipo (mesmas do web — UX: o usuário sabe o
 * que corrigir). Sem mensagem aqui, vale `DEFAULT_ERROR_TEXT`.
 */
const TYPE_ERROR_MESSAGES: Partial<Record<TextFieldType, string>> = {
  email: "E-mail inválido",
  phone: "Telefone inválido: use DDD + 9 dígitos",
  date: "Data inválida para o formato selecionado",
};

/** Dicas de formato por tipo (placeholder padrão quando o usuário não fornece). */
const TYPE_PLACEHOLDER_HINTS: Partial<Record<TextFieldType, string>> = {
  email: "nome@exemplo.com",
  phone: "(12) 3456-7890",
  url: "https://exemplo.com",
};

/** `keyboardType` por tipo — equivalente nativo do `inputMode` do web. */
const TYPE_KEYBOARD_TYPES: Partial<
  Record<TextFieldType, NonNullable<TextInputProps["keyboardType"]>>
> = {
  phone: "phone-pad",
  email: "email-address",
  number: "numeric",
  url: "url",
  // `search` não tem análogo em `KeyboardTypeOptions` do RN: teclado padrão.
  date: "number-pad",
  time: "numbers-and-punctuation",
};

const DEFAULT_ERROR_TEXT = "Error";

/** Altura base de cada linha em modo `multiline` (aproximação do `rows` web). */
const LINE_HEIGHT = 24;

export interface TextFieldProps {
  /** Variante visual. Padrão: `"filled"`. */
  variant?: TextFieldVariant;
  /** Dimensões do campo (apenas números = px em RN). */
  dimension?: DimensionProps;
  disabled?: boolean;
  /**
   * Rótulo do campo. No web um label flutua ao focar/preencher; em RN a
   * aproximação é renderizá-lo acima do campo em texto pequeno.
   */
  label?: string;
  /**
   * Chave do campo dentro do `Form` (`values`). Omitida, cai no `label`.
   * Sem nenhuma das duas o campo opera de forma isolada (o web usa o
   * `useId` do DOM como último fallback — improdutivo em RN).
   */
  name?: string;
  /**
   * Campo obrigatório: participa da agregação do `Form` — vazio, bloqueia o
   * submit e revela o erro após a tentativa de submit.
   */
  required?: boolean;
  /**
   * Validador do campo: recebe o valor atual e retorna uma mensagem de erro
   * (`string`) ou `undefined` (válido). Exibida no blur ou na tentativa de
   * submit; participa da agregação de erros do Form.
   */
  validate?: (value: string) => string | undefined;
  /** Token de cor de destaque da variante `filled` (par bg/contraste M3). */
  color?: ColorNamesTypes;
  /** Ícone exibido à esquerda (mesmo slot do web; RN sem decorators nativos). */
  leftIcon?: React.ReactNode;
  /** Ícone exibido à direita (cede para limpar/olhinho quando aplicável). */
  rightIcon?: React.ReactNode;
  placeholder?: string;
  type?: TextFieldType;
  /** Mensagens de apoio: erro com prioridade sobre o helper. */
  feedback?: TextFieldFeedback;
  /** Formato da máscara/validação do tipo `date`. Padrão: `"DD/MM/YYYY"`. */
  dateFormat?: DateFormat;
  /** Mostra `valor.length` (ou `atual/máximo`) no slot de apoio. */
  characterCount?: boolean;
  /** Limita a digitação do campo. */
  maxLength?: number;
  /** Permite múltiplas linhas de texto. */
  multiline?: boolean;
  /** Número de linhas quando `multiline` está ativo. Padrão: 2. */
  rows?: number;
  /**
   * Valor do campo. Informado, o campo vira controlado; omitido, o controle
   * é interno (valor inicial: `defaultValues` do Form ou `defaultValue`).
   */
  value?: string;
  /** Valor inicial do campo não controlado. */
  defaultValue?: string;
  /** Chamado a cada mudança de valor (após máscara/validador de tipo). */
  onChange?: (value: string) => void;
  /** Chamado no blur do campo. */
  onBlur?: () => void;
  /** Foca o campo na montagem. */
  autoFocus?: boolean;
  /** Só leitura (permite foco/seleção; `disabled` bloqueia totalmente). */
  readOnly?: boolean;
}

/**
 * TextField — campo de texto Material 3 para React Native.
 *
 * Port do web `packages/react/src/components/TextField`: mesmo conjunto de
 * tipos/máscaras/validação e a mesma integração com `FormContext`
 * (registro de valor/validade/erro, exibição condicionada a
 * `submitAttempted`/foco e reset via `resetToken`).
 *
 * Desvios em relação ao web (documentados por decisão de port):
 * - **Label**: sem animação flutuante de M3 — o label é renderizado acima
 *   do campo em texto pequeno (aproximação estática).
 * - **Variantes**: `filled` = fundo tonal (surfaceContainerHighest) + borda
 *   inferior; `outlined` = borda de 1px com cantos arredondados; estado de
 *   erro pinta borda e texto com a cor `error` do tema.
 * - **Props descartadas** (só DOM): `className`, atributos HTML e o modo
 *   seleção (`options`, `clearable`, `menuPosition`, `shadow` — dropdown
 *   DOM-específico). Sem `size`/`dense`: altura intrínseca do `TextInput`.
 * - **Teclado**: `inputMode` do web vira `keyboardType` por tipo
 *   (email→email-address, number→numeric, phone→phone-pad); `password` usa
 *   `secureTextEntry` (+ alternância de visibilidade como no web).
 * - **Decorator slots**: `leftIcon`/`rightIcon` (homólogos de
 *   startDecorator/endDecorator do M3, que no web são `leftIcon` + slot
 *   direito).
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

  // Chave estável do campo no Form: `name` explícito > label.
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

  // Controlled/uncontrolled: sem `value`, o estado é interno (padrão React).
  // O valor inicial vem de `defaultValues` do Form ou de `defaultValue`.
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState(() => {
    const initial = fieldKey != null ? defaultValues?.[fieldKey] : undefined;
    if (initial != null) return String(initial);
    return defaultValue ?? "";
  });
  const value = isControlled ? controlledValue : internalValue;

  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ── Validação ──────────────────────────────────────────────────────────
  // Invalidade de formato é crua (independe de foco); a exibição segue a
  // regra do web: erro próprio cede espaço em foco, obrigatório/cruzado
  // persistem e "Campo obrigatório" só aparece após submit tentado.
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
  const crossMessage =
    fieldKey != null && submitAttempted ? crossErrors?.[fieldKey] : undefined;
  // A mensagem própria do campo cede espaço enquanto em foco (o usuário
  // está corrigindo); obrigatório/cruzada persistem — explicam o bloqueio.
  const ownMessage = validateMessage ?? formatMessage;
  const displayMessage =
    crossMessage ??
    (!isFocused ? (ownMessage ?? requiredMessage) : requiredMessage);
  const hasError = displayMessage !== undefined;

  // ── Valor/máscaras (controlled ou interno + onChange sempre notificado) ─
  const setValue = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  // Wrapper para a assinatura do RN (`onChangeText` entrega texto puro —
  // sem evento sintético de input HTML como no web).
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
      // time, url, search e texto simples: valor direto.
      default:
        setValue(text);
    }
  };

  // ── Cores do tema (M3) ─────────────────────────────────────────────────
  // Fallbacks neutros quando não há ThemeProvider (o campo funciona
  // isolado, como no web via tokens CSS).
  const palette = useMemo(() => {
    const tokens = theme ?? {};
    return {
      onSurface: resolveThemeColor(tokens, "on-surface") ?? "#1C1B1F",
      variantFg: resolveThemeColor(tokens, "on-surface-variant") ?? "#49454F",
      outline: resolveThemeColor(tokens, "outline") ?? "#79747E",
      primary: resolveThemeColor(tokens, "primary") ?? "#6750A4",
      error: resolveThemeColor(tokens, "error") ?? "#B3261E",
      surfaceContainerHighest:
        resolveThemeColor(tokens, "surface-container-highest") ?? "#E6E0E9",
    };
  }, [theme]);

  // `filled`: fundo tonal — par de contraste do token `color` ou
  // surfaceContainerHighest (padrão M3) quando não há cor.
  const colorPair = useMemo(
    () => (color ? resolveThemeColorPair(theme ?? {}, color) : null),
    [color, theme],
  );
  const fieldBackground =
    variant === "filled"
      ? (colorPair?.bg ?? palette.surfaceContainerHighest)
      : "transparent";
  // Com par de cor, o texto/ícones consomem o fg do par (como no web).
  const contentColor = colorPair ? colorPair.fg : palette.onSurface;

  const borderColor = hasError
    ? palette.error
    : isFocused
      ? palette.primary
      : palette.outline;

  // ── Slot de apoio (M3): erro > contador de caracteres > helper ─────────
  const supportText = hasError
    ? (displayMessage ?? DEFAULT_ERROR_TEXT)
    : characterCount
      ? maxLength != null
        ? `${value.length}/${maxLength}`
        : String(value.length)
      : feedback?.helper;
  const supportColor = hasError ? palette.error : palette.variantFg;

  // ── Integridade no formulário: valor, validade, erro e reset ───────────
  // Valor vivo no Form: notificado a cada mudança do input.
  useEffect(() => {
    if (fieldKey == null) return;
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
    if (fieldKey == null || !required) return;
    setFieldValidity?.(fieldKey, isFieldValid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, required, isFieldValid]);

  // Mensagem de erro do próprio campo (validador/tipo): alimenta o
  // "validar tudo" na tentativa de submit e o `errors` do contexto.
  useEffect(() => {
    if (fieldKey == null) return;
    setError?.(fieldKey, validateMessage ?? formatMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldKey, validateMessage, formatMessage]);

  // Cleanup ao desmontar: o campo sai da agregação e do registro de erros.
  useEffect(
    () => () => {
      if (fieldKey == null) return;
      if (required) setFieldValidity?.(fieldKey, true);
      setError?.(fieldKey, undefined);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    // Captura única: limpa exatamente o registro desta instância.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // `reset()` do Form: campos com estado interno voltam ao valor inicial
  // (valor não controlado) quando o token muda.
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

  // Teclado por tipo (equivalente RN ao `inputMode` do web). Senha tem
  // teclado padrão — o `secureTextEntry` cuida da ocultação.
  const isPassword = type === "password";
  const keyboardType = isPassword ? undefined : TYPE_KEYBOARD_TYPES[type];
  const effectivePlaceholder =
    placeholder ?? TYPE_PLACEHOLDER_HINTS[type] ?? label;

  // Altura do container do campo: `multiline` deriva de `rows`; caso
  // contrário vale o mínimo M3 (56), ajustável por `dimension.height`.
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
    disabled && styles.field_disabled,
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
              color: disabled ? palette.variantFg : contentColor,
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
        {/* Slot direito (M3): erro > alternância de senha > limpar > rightIcon. */}
        {hasError ? (
          <View style={styles.iconRight}>
            <ErrorIcon size={20} color={palette.error} title="Erro de validação" />
          </View>
        ) : isPassword && !disabled && !readOnly ? (
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? "Ocultar senha" : "Mostrar senha"}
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
            accessibilityLabel="Limpar campo"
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
  // Filled: indicador de foco na borda inferior + cantos superiores arredondados.
  field_filled: {
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  // Outlined: borda completa de 1px com cantos arredondados.
  field_outlined: {
    borderWidth: 1,
    borderRadius: 4,
  },
  field_disabled: {
    opacity: 0.38,
  },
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