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
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor } from "../../theme/themeColors";

/** Variantes do seletor: overlay centralizado (`modal`) ou painel inline (`docked`). */
export type TimePickerVariant = "modal" | "docked";

export interface TimePickerAppearance {
  size?: SizesNamesTypes;
  background?: ColorNamesTypes;
  variant?: TimePickerVariant;
}

export interface TimePickerProps {
  /** Current value in "HH:MM" (24h) format. */
  value?: string;
  /** Called when the selection is confirmed. */
  onChange?: (value: string) => void;
  /** Controls the modal's open state. */
  open?: boolean;
  /** Called when the modal closes (cancel, scrim, Android back). */
  onClose?: () => void;
  /** Accessible label for the component. */
  label?: string;
  /** Disables interaction. */
  disabled?: boolean;
  /**
   * Component appearance. In RN `size` and `background` are accepted for
   * parity with web, but have no visual effect (the panel always uses the
   * theme's M3 tokens, like the web CSS).
   */
  appearance?: TimePickerAppearance;
  /**
   * Hour format: "24" for the 0–23 clock, "12" for the 1–12 clock with AM/PM.
   * When omitted, the user picks between 24/12 via buttons in the modal.
   */
  hourFormat?: "24" | "12";
  /** Text appearance (color, weight and size). */
  text?: TextAppearanceProps;
  /**
   * Panel shadow. In RN: `"none"`/`{ theme: "none" }` removes the shadow;
   * `"sm" | "md" | "lg"` map to elevations 1/2/3; manual fields
   * (offset/blur/opacity) become iOS shadows + elevation on Android.
   * Arbitrary CSS strings (e.g. `"var(--shadow-5)"`) are ignored;
   * `inset` has no RN equivalent.
   */
  shadow?: ShadowProps | string;
  /** Panel dimensions (numbers only = px in RN). */
  dimension?: DimensionProps;
  /** Additional panel style. */
  style?: StyleProp<ViewStyle>;
  // Note: web's `className` was removed — there are no CSS classes in RN. The
  // web's Esc/scrim closing becomes `onRequestClose` + scrim tap.
}

// M3 fallbacks ("light" scheme) for use outside a ThemeProvider.
const FALLBACK = {
  primary: LIGHT.primary,
  onPrimary: LIGHT.onPrimary,
  secondaryContainer: LIGHT.secondaryContainer,
  onSecondaryContainer: LIGHT.onSecondaryContainer,
  surfaceContainerHigh: LIGHT.surfaceContainerHigh,
  surfaceContainerHighest: LIGHT.surfaceContainerHighest,
  onSurface: LIGHT.onSurface,
  onSurfaceVariant: LIGHT.onSurfaceVariant,
  outline: LIGHT.outline,
  error: LIGHT.error,
  scrim: LIGHT.scrim,
  shadow: LIGHT.shadow,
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

/** Panel shadow: maps the `shadow` prop to a native ViewStyle. */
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

  // Web names ("sm" | "md" | "lg") → equivalent M3 elevations.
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
    // CSS strings (var(...), numbers) do not apply in RN.
    return getNativeShadowStyle(level, shadowColor);
  }
  if (themeName !== undefined) {
    return getNativeShadowStyle(level, shadowColor);
  }

  // Manual fields: iOS shadows + elevation for Android.
  const base = getNativeShadowStyle(level, shadowColor);
  return {
    ...base,
    shadowColor,
    shadowOpacity: shadow.opacity ?? 0.16,
    shadowRadius: (shadow.blur ?? 8) / 2,
    // `inset` has no RN equivalent.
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
  label = "Select a time",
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

  // Numeric `DimensionProps` becomes the panel's width/max width.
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
    surfaceContainerHighest:
      resolveThemeColor(theme, "surface-container-highest") ??
      FALLBACK.surfaceContainerHighest,
    outline: resolveThemeColor(theme, "outline") ?? FALLBACK.outline,
    shadowColor: resolveThemeColor(theme, "shadow") ?? FALLBACK.shadow,
  };

  const parsed = parseTime(value);
  const [selectedHour, setSelectedHour] = useState(parsed?.hour ?? 12);
  const [selectedMinute, setSelectedMinute] = useState(parsed?.minute ?? 0);
  const [isAM, setIsAM] = useState(parsed ? parsed.hour < 12 : true);
  const [dialMode, setDialMode] = useState<"hour" | "minute">("hour");
  // When hourFormat is not provided, the user picks 24h or 12h via buttons.
  const [is24hState, setIs24hState] = useState(false);
  const is24h = hourFormat !== undefined ? hourFormat === "24" : is24hState;

  // Text being edited in the type-in fields (empty = shows the state value
  // as a placeholder — RN approximation of the web's overlaid input).
  const [hourText, setHourText] = useState("");
  const [minuteText, setMinuteText] = useState("");
  // Field being typed into: controls the hint shown below the hour picker.
  const [typingHint, setTypingHint] = useState<"hour" | "minute" | null>(null);

  // Valid ranges for each field according to the selected format.
  const hourMax = is24h ? 23 : 12;
  const hourMin = is24h ? 0 : 1;

  // When leaving a type-in field, validates and normalizes the state
  // (e.g. "5" -> "05"). Out of range, keeps the error visible and the state
  // intact — the OK button stays disabled until the user fixes it.
  const normalizeTypedText = (mode: "hour" | "minute") => {
    const currentText = mode === "hour" ? hourText : minuteText;
    if (!currentText) return; // empty: keep the state's displayed value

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

  // Typing error: complete text (2 digits) outside the valid range.
  // With 1 digit there is no error: the second digit can still complete a
  // valid value (e.g. "0" -> "05").
  const hourOutOfRange =
    hourText.length === 2 &&
    (Number(hourText) < hourMin || Number(hourText) > hourMax);
  const minuteOutOfRange = minuteText.length === 2 && Number(minuteText) > 59;

  // Syncs internal state when the external value changes. The dial reset
  // (dialMode/texts) happens on open: external `value` updates must not
  // change the selection mode out from under the user.
  useEffect(() => {
    const p = parseTime(value);
    if (p) {
      setSelectedHour(p.hour);
      setSelectedMinute(p.minute);
      setIsAM(p.hour < 12);
    }
  }, [value]);

  // On picker open, resets the interaction state.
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

  // ── Disabled state (placeholder) ─────────────────────────────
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
          // Disabled: use the surface-container-highest token, matching the
          // library's disabled design.
          backgroundColor: colors.surfaceContainerHighest,
        }}
      >
        <ClockIcon size={16} color={colors.outline} />
        <RNText style={{ fontSize: 15, color: colors.outline }}>
          {value ? value : "Select a time"}
        </RNText>
      </View>
    );
  }

  const displayHour = is24h ? selectedHour : selectedHour % 12 || 12;

  const displayHourText =
    hourText !== "" ? hourText.padStart(2, "0") : String(displayHour).padStart(2, "0");
  const displayMinuteText =
    minuteText !== "" ? minuteText.padStart(2, "0") : String(selectedMinute).padStart(2, "0");

  /** Hour/minute type-in field (display-small, active = primary). */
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
          // No text yet: mirrors the displayed value for typing (same as web).
          if (!fieldText) {
            if (mode === "hour") setHourText(display);
            else setMinuteText(display);
          }
        }}
        onChangeText={(raw) => {
          // Syncs the typed value (Backspace among others) with the state.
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
              ? "Type hour (0 to 23)"
              : "Type hour (1 to 12)"
            : "Type minute (0 to 59)"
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

  /** 12h/24h or AM/PM toggle button (40px pill, active = secondary-container). */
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

  // Typing hint/error (own line with reserved minimum height).
  const hintText = hourOutOfRange
    ? is24h
      ? "Enter a value from 0 to 23"
      : "Enter a value from 1 to 12"
    : minuteOutOfRange
      ? "Enter a value from 0 to 59"
      : typingHint === "hour"
        ? is24h
          ? "Type the desired hour (00 to 23)"
          : "Type the desired hour (01 to 12)"
        : typingHint === "minute"
          ? "Type the desired minutes (00 to 59)"
          : "";

  // ── Panel ─────────────────────────────────────────────────────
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
        {/* 24/12 toggle: only when the hourFormat prop is not provided */}
        {hourFormat === undefined && (
          <View style={{ flexDirection: "row", gap: 4 }}>
            {renderToggleButton("12h", !is24h, "12h", () => {
              setIs24hState(false);
              setDialMode("hour");
            }, "12-hour format")}
            {renderToggleButton("24h", is24h, "24h", () => {
              setIs24hState(true);
              setDialMode("hour");
            }, "24-hour format")}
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

        {/* Period selector (12h only) */}
        {!is24h && (
          <View style={{ flexDirection: "row", gap: 4 }}>
            {renderToggleButton("AM", isAM, "AM", () => setIsAM(true), "AM")}
            {renderToggleButton("PM", !isAM, "PM", () => setIsAM(false), "PM")}
          </View>
        )}

        {/* Typing hint: fixed minimum height keeps the panel from "jumping". */}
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
        <Button label="Cancel" variant="text" onClick={handleCancel} />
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
          backgroundColor: scrim + "52", // 32% opacity (same as web)
        }}
      >
        {/* Tapping outside the panel closes it (web scrim equivalent). */}
        <Pressable
          onPress={onClose}
          accessibilityLabel="Close time picker"
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        {panel}
      </View>
    </Modal>
  );
}