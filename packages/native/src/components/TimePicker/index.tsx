import React, { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  Text as RNText,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  getNativeShadowStyle,
  type ColorNamesTypes,
  type DimensionProps,
  type ElevationLevel,
  type ShadowProps,
  type SizesNamesTypes,
} from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";

import { Button } from "../Button";
import { ClockIcon } from "../../icons";
import { useThemeOptional } from "../../theme/ThemeProvider";
import { resolveThemeColor } from "../../theme/themeColors";

/** Variantes do seletor: overlay centralizado (`modal`) ou painel inline (`docked`). */
export type TimePickerVariant = "modal" | "docked";

export interface TimePickerAppearance {
  size?: SizesNamesTypes;
  background?: ColorNamesTypes;
  variant?: TimePickerVariant;
}

export interface TimePickerProps {
  /** Valor atual no formato "HH:MM" (24h). */
  value?: string;
  /** Chamado ao confirmar a seleção. */
  onChange?: (value: string) => void;
  /** Controla a abertura do modal. */
  open?: boolean;
  /** Chamado ao fechar o modal (cancelar, scrim, voltar do Android). */
  onClose?: () => void;
  /** Rótulo acessível do componente. */
  label?: string;
  /** Desabilita a interação. */
  disabled?: boolean;
  /**
   * Aparência do componente. Em RN `size` e `background` são aceitos para
   * paridade com o web, mas não têm efeito visual (o painel usa sempre os
   * tokens M3 do tema, como no CSS web).
   */
  appearance?: TimePickerAppearance;
  /**
   * Formato de hora: "24" para relógio 0–23, "12" para relógio 1–12 com AM/PM.
   * Quando omitido, o usuário escolhe entre 24/12 via botões no modal.
   */
  hourFormat?: "24" | "12";
  /** Aparência do texto (cor, peso e tamanho). */
  text?: TextAppearanceProps;
  /**
   * Sombra do painel. Em RN: `"none"`/`{ theme: "none" }` remove a sombra;
   * `"sm" | "md" | "lg"` mapeiam para as elevações 1/2/3; campos manuais
   * (offset/blur/opacity) viram sombras do iOS + elevação no Android.
   * Strings CSS arbitrárias (ex.: `"var(--shadow-5)"`) são ignoradas;
   * `inset` não tem equivalente em RN.
   */
  shadow?: ShadowProps | string;
  /** Dimensões do painel (apenas números = px em RN). */
  dimension?: DimensionProps;
  /** Estilo adicional do painel. */
  style?: StyleProp<ViewStyle>;
  // Obs.: `className` do web foi removido — em RN não há classes CSS. O
  // fechamento por Esc/scrim do web vira `onRequestClose` + toque no scrim.
}

// Fallbacks M3 (esquema "light") para uso fora de um ThemeProvider.
const FALLBACK = {
  primary: "#65558F",
  onPrimary: "#FFFFFF",
  secondaryContainer: "#E8DEF8",
  onSecondaryContainer: "#4A4458",
  surfaceContainerHigh: "#ECE6EE",
  onSurface: "#1D1B20",
  onSurfaceVariant: "#49454E",
  error: "#BA1A1A",
  scrim: "#000000",
  shadow: "#000000",
};

function parseTime(value?: string): { hour: number; minute: number } | null {
  if (!value) return null;
  const match = value.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Sombra do painel: mapeia a prop `shadow` para ViewStyle nativo. */
function resolvePanelShadow(
  shadow: ShadowProps | string | undefined | null,
  level: ElevationLevel,
  shadowColor: string,
): ViewStyle {
  if (shadow == null) return getNativeShadowStyle(level, shadowColor);

  const named =
    typeof shadow === "string" ? shadow.trim().toLowerCase() : undefined;
  const themeName =
    typeof shadow === "object" ? shadow.theme : undefined;

  if (named === "none" || themeName === "none") return {};

  // Nomes do web ("sm" | "md" | "lg") → elevações M3 equivalentes.
  const ELEVATION_BY_NAME: Record<string, ElevationLevel> = {
    sm: 1,
    md: 2,
    lg: 3,
  };
  const byName =
    (named !== undefined ? ELEVATION_BY_NAME[named] : undefined) ??
    (themeName !== undefined ? ELEVATION_BY_NAME[themeName] : undefined);
  if (byName !== undefined) return getNativeShadowStyle(byName, shadowColor);

  if (typeof shadow === "string") {
    // Strings CSS (var(...), números) não se aplicam em RN.
    return getNativeShadowStyle(level, shadowColor);
  }
  if (themeName !== undefined) {
    return getNativeShadowStyle(level, shadowColor);
  }

  // Campos manuais: sombras iOS + elevação para o Android.
  const base = getNativeShadowStyle(level, shadowColor);
  return {
    ...base,
    shadowColor,
    shadowOpacity: shadow.opacity ?? 0.16,
    shadowRadius: (shadow.blur ?? 8) / 2,
    // `inset` não tem equivalente em RN.
    shadowOffset: {
      width: shadow.position?.horizontal ?? 0,
      height: shadow.position?.vertical ?? 0,
    },
  };
}

export function TimePicker({
  value,
  onChange,
  open = false,
  onClose,
  label = "Selecione um horário",
  disabled = false,
  appearance,
  hourFormat,
  text,
  shadow,
  dimension,
  style,
}: TimePickerProps) {
  const { variant = "modal" } = appearance ?? {};
  const theme = useThemeOptional() ?? {};

  // `DimensionProps` numérico vira largura/máx. largura do painel.
  const panelDimension: ViewStyle = (() => {
    const px = (v: number | string | undefined): number | undefined =>
      typeof v === "number" ? v : undefined;
    const width = px(dimension?.width);
    return {
      ...(width !== undefined && { width, maxWidth: width }),
      ...(px(dimension?.minWidth) !== undefined && {
        minWidth: px(dimension?.minWidth),
      }),
      ...(px(dimension?.maxWidth) !== undefined && {
        maxWidth: px(dimension?.maxWidth),
      }),
      ...(px(dimension?.height) !== undefined && {
        height: px(dimension?.height),
      }),
      ...(px(dimension?.minHeight) !== undefined && {
        minHeight: px(dimension?.minHeight),
      }),
    };
  })();

  const colors = {
    panel:
      resolveThemeColor(theme, "surface-container-high") ??
      FALLBACK.surfaceContainerHigh,
    onSurface: resolveThemeColor(theme, "on-surface") ?? FALLBACK.onSurface,
    onSurfaceVariant:
      resolveThemeColor(theme, "on-surface-variant") ??
      FALLBACK.onSurfaceVariant,
    primary: resolveThemeColor(theme, "primary") ?? FALLBACK.primary,
    onPrimary: resolveThemeColor(theme, "on-primary") ?? FALLBACK.onPrimary,
    secondaryContainer:
      resolveThemeColor(theme, "secondary-container") ??
      FALLBACK.secondaryContainer,
    onSecondaryContainer:
      resolveThemeColor(theme, "on-secondary-container") ??
      FALLBACK.onSecondaryContainer,
    error: resolveThemeColor(theme, "error") ?? FALLBACK.error,
    shadowColor: resolveThemeColor(theme, "shadow") ?? FALLBACK.shadow,
  };

  const parsed = parseTime(value);
  const [selectedHour, setSelectedHour] = useState(parsed?.hour ?? 12);
  const [selectedMinute, setSelectedMinute] = useState(parsed?.minute ?? 0);
  const [isAM, setIsAM] = useState(parsed ? parsed.hour < 12 : true);
  const [dialMode, setDialMode] = useState<"hour" | "minute">("hour");
  // Quando hourFormat não é fornecido, o usuário escolhe 24h ou 12h via botões.
  const [is24hState, setIs24hState] = useState(false);
  const is24h = hourFormat !== undefined ? hourFormat === "24" : is24hState;

  // Texto em edição nos campos de digitação (vazio = mostra o valor do estado
  // como placeholder — aproximação RN do input sobreposto do web).
  const [hourText, setHourText] = useState("");
  const [minuteText, setMinuteText] = useState("");
  // Campo em digitação: controla a exibição da dica abaixo do seletor de hora.
  const [typingHint, setTypingHint] = useState<"hour" | "minute" | null>(null);

  // Intervalos válidos de cada campo conforme o formato selecionado.
  const hourMax = is24h ? 23 : 12;
  const hourMin = is24h ? 0 : 1;

  // Ao sair de um campo de digitação, valida e normaliza o estado
  // (ex.: "5" -> "05"). Fora do intervalo, mantém o erro visível e o estado
  // intacto — o botão OK continua desabilitado até o usuário corrigir.
  const normalizeTypedText = (mode: "hour" | "minute") => {
    const currentText = mode === "hour" ? hourText : minuteText;
    if (!currentText) return; // vazio: mantém o valor de exibição do estado

    const max = mode === "minute" ? 59 : hourMax;
    const min = mode === "hour" ? hourMin : 0;
    const num = Number(currentText);
    if (num > max || num < min) return;

    const normalized = String(num).padStart(2, "0");
    if (mode === "hour") {
      setHourText(normalized);
      setSelectedHour(num);
    } else {
      setMinuteText(normalized);
      setSelectedMinute(num);
    }
  };

  // Erro de digitação: texto completo (2 dígitos) fora do intervalo válido.
  // Com 1 dígito não há erro: o segundo pode ainda completar um valor válido
  // (ex.: "0" -> "05").
  const hourOutOfRange =
    hourText.length === 2 &&
    (Number(hourText) < hourMin || Number(hourText) > hourMax);
  const minuteOutOfRange = minuteText.length === 2 && Number(minuteText) > 59;

  // Sincroniza o estado interno quando o valor externo muda. O reset do
  // dial (dialMode/textos) acontece na abertura: atualizações externas de
  // `value` não devem trocar o modo de seleção embaixo do usuário.
  useEffect(() => {
    const p = parseTime(value);
    if (p) {
      setSelectedHour(p.hour);
      setSelectedMinute(p.minute);
      setIsAM(p.hour < 12);
    }
  }, [value]);

  // Na abertura do seletor, reseta o estado da interação.
  useEffect(() => {
    if (!open) return;
    setDialMode("hour");
    setHourText("");
    setMinuteText("");
    setTypingHint(null);
  }, [open]);

  const handleConfirm = () => {
    if (hourOutOfRange || minuteOutOfRange) return;
    let hour = selectedHour;
    if (!is24h) {
      if (isAM && hour === 12) hour = 0;
      if (!isAM && hour !== 12) hour += 12;
    }
    onChange?.(formatTime(hour, selectedMinute));
    onClose?.();
  };

  const handleCancel = () => {
    onClose?.();
  };

  // ── Estado desabilitado (placeholder) ─────────────────────────
  if (disabled) {
    return (
      <View
        accessibilityState={{ disabled: true }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderRadius: 8,
          backgroundColor: colors.onSurface + "1F", // ~12% de on-surface
          opacity: 0.38,
        }}
      >
        <ClockIcon size={16} color={colors.onSurfaceVariant} />
        <RNText style={{ fontSize: 15, color: colors.onSurfaceVariant }}>
          {value ? value : "Selecione um horário"}
        </RNText>
      </View>
    );
  }

  const displayHour = is24h ? selectedHour : selectedHour % 12 || 12;

  const displayHourText =
    hourText !== "" ? hourText.padStart(2, "0") : String(displayHour).padStart(2, "0");
  const displayMinuteText =
    minuteText !== "" ? minuteText.padStart(2, "0") : String(selectedMinute).padStart(2, "0");

  /** Campo de digitação de hora/minuto (display-small, ativo = primary). */
  const renderTimeField = (mode: "hour" | "minute") => {
    const active = dialMode === mode;
    const fieldText = mode === "hour" ? hourText : minuteText;
    const display = mode === "hour" ? displayHourText : displayMinuteText;
    return (
      <TextInput
        value={fieldText}
        placeholder={display}
        placeholderTextColor={colors.onSurfaceVariant}
        keyboardType="number-pad"
        maxLength={2}
        onFocus={() => {
          setDialMode(mode);
          setTypingHint(mode);
          // Sem texto ainda: espelha o valor exibido para digitação (id. web).
          if (!fieldText) {
            if (mode === "hour") setHourText(display);
            else setMinuteText(display);
          }
        }}
        onChangeText={(raw) => {
          // Sincroniza o valor digitado (Backspace entre outros) com o estado.
          const digits = raw.replace(/\D/g, "").slice(0, 2);
          if (mode === "hour") {
            setHourText(digits);
            const num = Number(digits);
            if (digits && num <= hourMax) setSelectedHour(num);
          } else {
            setMinuteText(digits);
            const num = Number(digits);
            if (digits && num <= 59) setSelectedMinute(num);
          }
        }}
        onBlur={() => {
          setTypingHint(null);
          normalizeTypedText(mode);
        }}
        accessibilityLabel={
          mode === "hour"
            ? is24h
              ? "Digitar hora (0 a 23)"
              : "Digitar hora (1 a 12)"
            : "Digitar minuto (0 a 59)"
        }
        style={{
          minWidth: 72,
          height: 56,
          paddingHorizontal: 12,
          borderRadius: 16,
          textAlign: "center",
          fontSize: text?.size ?? 36,
          fontWeight: text?.weight ?? "400",
          color: active ? colors.onPrimary : colors.onSurfaceVariant,
          backgroundColor: active ? colors.primary : "transparent",
        }}
      />
    );
  };

  /** Botão de toggle 12h/24h ou AM/PM (pílula 40px, ativo = secondary-container). */
  const renderToggleButton = (
    key: string,
    active: boolean,
    textContent: string,
    onPress: () => void,
    ariaLabel: string,
  ) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ checked: active }}
      accessibilityLabel={ariaLabel}
      style={{
        height: 40,
        paddingHorizontal: 12,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: active ? colors.secondaryContainer : "transparent",
      }}
    >
      <RNText
        style={{
          fontSize: 14,
          fontWeight: "500",
          color: active ? colors.onSecondaryContainer : colors.onSurfaceVariant,
        }}
      >
        {textContent}
      </RNText>
    </Pressable>
  );

  // Dica de digitação/erro (linha própria com altura mínima reservada).
  const hintText = hourOutOfRange
    ? is24h
      ? "Digite um valor de 0 a 23"
      : "Digite um valor de 1 a 12"
    : minuteOutOfRange
      ? "Digite um valor de 0 a 59"
      : typingHint === "hour"
        ? is24h
          ? "Digite a hora desejada (00 a 23)"
          : "Digite a hora desejada (01 a 12)"
        : typingHint === "minute"
          ? "Digite os minutos desejados (00 a 59)"
          : "";

  // ── Painel ───────────────────────────────────────────────────
  const panelStyle: ViewStyle = {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
    backgroundColor: colors.panel,
    borderRadius: 28,
    overflow: "hidden",
    ...resolvePanelShadow(
      shadow,
      variant === "modal" ? 2 : 1,
      colors.shadowColor,
    ),
    ...panelDimension,
  };

  const panel = (
    <View
      {...(variant === "modal"
        ? {
            accessibilityRole: "dialog" as const,
            accessibilityViewIsModal: true,
          }
        : {})}
      accessibilityLabel={label}
      style={[panelStyle, style]}
    >
      <View
        style={{
          alignItems: "center",
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: 8,
          gap: 8,
        }}
      >
        {/* 24/12 toggle: só quando a prop hourFormat não é fornecida */}
        {hourFormat === undefined && (
          <View style={{ flexDirection: "row", gap: 4 }}>
            {renderToggleButton("12h", !is24h, "12h", () => {
              setIs24hState(false);
              setDialMode("hour");
            }, "Formato 12 horas")}
            {renderToggleButton("24h", is24h, "24h", () => {
              setIs24hState(true);
              setDialMode("hour");
            }, "Formato 24 horas")}
          </View>
        )}

        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          {renderTimeField("hour")}
          <RNText
            style={{
              fontSize: text?.size ?? 36,
              color: colors.onSurfaceVariant,
              marginHorizontal: 2,
            }}
          >
            :
          </RNText>
          {renderTimeField("minute")}
        </View>

        {/* Seletor de período (apenas 12h) */}
        {!is24h && (
          <View style={{ flexDirection: "row", gap: 4 }}>
            {renderToggleButton("AM", isAM, "AM", () => setIsAM(true), "AM")}
            {renderToggleButton("PM", !isAM, "PM", () => setIsAM(false), "PM")}
          </View>
        )}

        {/* Dica de digitação: altura mínima fixa evita que o painel "pule". */}
        <RNText
          accessibilityLiveRegion="polite"
          style={{
            minHeight: 16,
            fontSize: 12,
            textAlign: "center",
            color: hourOutOfRange || minuteOutOfRange
              ? colors.error
              : colors.onSurfaceVariant,
          }}
        >
          {hintText}
        </RNText>
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 8,
          paddingHorizontal: 24,
          paddingTop: 8,
          paddingBottom: 24,
        }}
      >
        <Button label="Cancelar" variant="text" onClick={handleCancel} />
        <Button
          label="OK"
          variant="filled"
          onClick={handleConfirm}
          disabled={hourOutOfRange || minuteOutOfRange}
        />
      </View>
    </View>
  );

  if (variant === "docked") {
    return open ? panel : null;
  }

  if (!open) return null;

  const scrim = resolveThemeColor(theme, "scrim") ?? FALLBACK.scrim;

  return (
    <Modal visible={open} transparent statusBarTranslucent onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          backgroundColor: scrim + "52", // 32% de opacidade (id. web)
        }}
      >
        {/* Toque fora do painel fecha (equivalente ao scrim do web). */}
        <Pressable
          onPress={onClose}
          accessibilityLabel="Fechar seletor de horário"
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        {panel}
      </View>
    </Modal>
  );
}