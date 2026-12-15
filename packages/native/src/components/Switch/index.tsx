import React from "react";
import {
  Animated,
  Pressable,
  Text as RNText,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import type {
  AccentColorNamesTypes,
  BorderAppearanceProps,
  DimensionProps,
  SizesNamesTypes,
  TextAppearanceProps,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { resolveThemeColor } from "../../theme/themeColors";

/**
 * Aparência agrupada do Switch — mesma API/definição do web
 * (definida no arquivo do componente web).
 */
export interface SwitchAppearanceProps {
  /** Escala do track e do handle. Padrão: "medium". */
  size?: SizesNamesTypes;
  /** Cor de destaque (padrão: "primary"). */
  background?: AccentColorNamesTypes;
}

/**
 * Switch — seguindo o Material 3 (M3) do Google (port do componente web).
 *
 * Geometria espelha o `Switch.module.css`: track 52x32px no padrão com
 * handle 16px (off) / 24px (on) e deslocamento de 20px; variantes de
 * tamanho remapeiam track/handle/translate por escala (tabela abaixo).
 *
 * Semântica M3 (espelha o CSS web):
 * - off: track com borda `outline` e fundo `surfaceVariant`, handle
 *   pequeno na cor `outline` à esquerda
 * - on: track preenchida com a cor de destaque, handle maior (24px) na
 *   cor `onPrimary` (token fixo do CSS web) à direita
 * - disabled: opacidade reduzida em qualquer estado
 *
 * Diferenças em relação ao web:
 * - As props `shadow` e `className` foram removidas (sombras nativas em
 *   RN vêm do tema/elevation; `className` não tem equivalente).
 * - A animação usa `Animated` com `useNativeDriver` (~180ms) para o
 *   deslocamento do handle; o crescimento simultâneo do handle segue o
 *   estado de origem/destino (sem interpolacção de tamanho).
 * - Modos controlado/não controlado via `checked?: boolean`.
 *
 * Acessibilidade:
 * - `Pressable` com `accessibilityRole="switch"` e estado `checked`
 *   + `disabled`.
 */
export interface SwitchProps {
  /** Texto exibido ao lado do switch. */
  label?: React.ReactNode;
  /** Estado ligado/desligado. Quando omitido, controlado internamente. */
  checked?: boolean;
  /** Desabilita o Switch. */
  disabled?: boolean;
  /** Chamado com o novo valor (boolean) ao alternar. */
  onChange?: (checked: boolean) => void;
  /** Aparência do track (tamanho e cor de destaque). */
  appearance?: SwitchAppearanceProps;
  /** Estilo do texto (label). */
  text?: TextAppearanceProps;
  /** Estilo da borda do track. */
  border?: BorderAppearanceProps;
  /** Dimensões customizadas do contêiner. */
  dimension?: DimensionProps;
  /** Espaço entre o switch e o rótulo (px). Padrão: 12. */
  gap?: number;
  /** Estilo adicional aplicado ao contêiner. */
  style?: StyleProp<ViewStyle>;
}

// ── Geometria por escala (Switch.module.css) ───────────────
interface SwitchSizeTokens {
  trackWidth: number;
  trackHeight: number;
  handleOff: number;
  handleOn: number;
  translateOn: number;
}

const SIZE_TOKENS: Record<SizesNamesTypes, SwitchSizeTokens> = {
  extra_small: {
    trackWidth: 40,
    trackHeight: 26,
    handleOff: 12,
    handleOn: 18,
    translateOn: 15,
  },
  small: {
    trackWidth: 46,
    trackHeight: 28,
    handleOff: 14,
    handleOn: 21,
    translateOn: 17,
  },
  medium: {
    trackWidth: 52,
    trackHeight: 32,
    handleOff: 16,
    handleOn: 24,
    translateOn: 20,
  },
  large: {
    trackWidth: 58,
    trackHeight: 36,
    handleOff: 18,
    handleOn: 27,
    translateOn: 22,
  },
  extra_large: {
    trackWidth: 64,
    trackHeight: 40,
    handleOff: 20,
    handleOn: 30,
    translateOn: 24,
  },
};

/** Duração da transição do handle (~0.2s do CSS web). */
const ANIMATION_DURATION = 180;

/** Variantes de destaque do CSS → token do tema (warning→error etc). */
const ACCENT_TOKEN: Record<AccentColorNamesTypes, string> = {
  primary: "primary",
  secondary: "secondary",
  error: "error",
  warning: "error",
  info: "secondary",
  success: "tertiary",
  tertiary: "tertiary",
};

/** Converte dimensões do core para estilos do RN (número = dp; "%" preservado). */
function toRNDimension(
  value: number | string | undefined,
): number | string | undefined {
  if (value == null) return undefined;
  if (typeof value === "number") return value;
  return value.endsWith("%") ? value : undefined;
}

/**
 * Switch — controle ligado/desligado M3 com rótulo e modos
 * controlado/não controlado.
 *
 * @example
 * ```tsx
 * <Switch label="Notificações" checked={on} onChange={setOn} />
 * <Switch appearance={{ size: "large", background: "error" }} label="Modo seguro" />
 * ```
 */
export const Switch = React.memo(function Switch({
  label,
  checked,
  disabled = false,
  onChange,
  appearance,
  text,
  border,
  dimension,
  gap = 12,
  style,
}: SwitchProps) {
  const themeContext = useThemeOptional();
  const theme = themeContext?.theme as Record<string, string> | undefined;

  // Controle não controlado quando `checked` não é informado.
  const [internalChecked, setInternalChecked] = React.useState(false);
  const isControlled = typeof checked === "boolean";
  const isChecked = isControlled ? checked : internalChecked;

  const sizeName: SizesNamesTypes = appearance?.size ?? "medium";
  const tokens = SIZE_TOKENS[sizeName];

  const accentName = appearance?.background ?? "primary";
  const accent = theme
    ? resolveThemeColor(theme, ACCENT_TOKEN[accentName])
    : undefined;
  const accentColor = accent ?? theme?.primary;

  // Cores do track/handle espelhando o Switch.module.css.
  const trackOff = theme?.surfaceVariant ?? "transparent";
  const trackBorderWidth = border?.width ?? 2;
  const trackBorderColor = border?.color
    ? (resolveThemeColor(theme ?? {}, border.color === "notFocus" ? "outline" : border.color) ??
      theme?.outline)
    : theme?.outline;
  const handleOnColor = theme?.onPrimary;
  const handleOffColor = theme?.outline;

  // Posição do handle: deslocamento entre off (16px) e on (24px).
  const translateAnim = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(translateAnim, {
      toValue: isChecked ? 1 : 0,
      duration: ANIMATION_DURATION,
      useNativeDriver: true,
    }).start();
  }, [isChecked, translateAnim]);

  const translateX = translateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, tokens.translateOn],
  });

  const handleSize = isChecked ? tokens.handleOn : tokens.handleOff;
  // Recuo de 4px do CSS (padding do track entre o handle e a borda).
  const handleLeft = trackBorderWidth + 4;
  const handleTop = (tokens.trackHeight - handleSize) / 2;

  const handlePress = React.useCallback(() => {
    const next = !isChecked;
    if (!isControlled) setInternalChecked(next);
    onChange?.(next);
  }, [isChecked, isControlled, onChange]);

  const containerStyle = React.useMemo<StyleProp<ViewStyle>>(
    () => [
      {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 48, // alvo de toque M3 (Switch.module.css)
        paddingHorizontal: 4,
        // gap={0} é válido — só ignoramos `undefined`.
        gap,
        opacity: disabled ? 0.6 : 1,
      },
      dimension
        ? {
            width: toRNDimension(dimension.width),
            height: toRNDimension(dimension.height),
            minWidth: toRNDimension(dimension.minWidth),
            minHeight: toRNDimension(dimension.minHeight),
            maxWidth: toRNDimension(dimension.maxWidth),
            maxHeight: toRNDimension(dimension.maxHeight),
          }
        : undefined,
      style,
    ],
    [gap, disabled, dimension, style],
  );

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isChecked, disabled }}
      disabled={disabled}
      onPress={handlePress}
      style={containerStyle}
    >
      <View
        style={{
          width: tokens.trackWidth,
          height: tokens.trackHeight,
          borderWidth: trackBorderWidth,
          borderRadius: tokens.trackHeight / 2,
          borderColor: isChecked ? accentColor : trackBorderColor,
          backgroundColor: isChecked ? accentColor : trackOff,
          justifyContent: "center",
        }}
      >
        <Animated.View
          style={{
            position: "absolute",
            left: handleLeft,
            top: handleTop,
            width: handleSize,
            height: handleSize,
            borderRadius: handleSize / 2,
            backgroundColor: isChecked ? handleOnColor : handleOffColor,
            transform: [{ translateX }],
          }}
        />
      </View>
      {label != null && (
        <RNText
          style={{
            fontSize: text?.size ?? 14,
            // O core usa números de peso (formato CSS); o cast só alinha os tipos.
            fontWeight: text?.weight as TextStyle["fontWeight"],
            // O CSS do web mantém o rótulo em on-surface.
            color: theme?.onSurface,
          }}
        >
          {label}
        </RNText>
      )}
    </Pressable>
  );
});