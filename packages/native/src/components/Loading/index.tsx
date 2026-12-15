import React from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text as RNText,
  View as RNView,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { resolveThemeColor } from "../../theme/themeColors";

/**
 * Loading — indicador de carregamento, mesma API do Loading web.
 *
 * Tipos de animação:
 * - `spinner` (padrão): `ActivityIndicator` nativo.
 * - `dots`: três pontos pulsando em sequência (`Animated`).
 * - `bars`: três barras verticais pulsando em sequência (`Animated`).
 * - `ring`: anel — aproximação via `ActivityIndicator` com espessura.
 * - `pulse`: círculo que cresce e diminui (`Animated`).
 */
export type LoadingType = "spinner" | "dots" | "bars" | "ring" | "pulse";
export type LoadingSize = "small" | "medium" | "large";
export type LoadingColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "error"
  | "warning"
  | "info"
  | "success";

export interface LoadingOverlayConfig {
  /** Cor de fundo do overlay (nome de tema ou literal de cor). Padrão: cor de fundo do tema. */
  color?: string;
  /** Opacidade do fundo (0 a 1). Padrão: 0.7. */
  opacity?: number;
}

export interface LoadingSolidConfig {
  /** Cor de fundo sólida (nome de tema ou literal de cor). Padrão: cor de fundo do tema. */
  color?: string;
}

export interface LoadingProps {
  /** Tipo de animação. Padrão: `"spinner"`. */
  type?: LoadingType;
  /** Tamanho do indicador. Padrão: `"medium"`. */
  size?: LoadingSize;
  /** Cor de destaque. Padrão: `"primary"`. */
  color?: LoadingColor;
  /** Texto opcional exibido ao lado do indicador. */
  label?: string;
  /**
   * Quando `true`, ocupa a tela inteira com fundo semi-transparente.
   * Também aceita `{ color?: string; opacity?: number }`.
   * Com `solid`, `solid` vence. Padrão: `false`.
   */
  overlay?: boolean | LoadingOverlayConfig;
  /**
   * Quando `true`, ocupa a tela inteira com fundo sólido.
   * Também aceita `{ color?: string }`. Padrão: `false`.
   */
  solid?: boolean | LoadingSolidConfig;
  // Obs.: `className` do web foi removido — em RN não há classes CSS.
}

// Diâmetro do indicador em px por tamanho (espelha o CSS web: 20/32/48).
const SIZE_PX: Record<LoadingSize, number> = {
  small: 20,
  medium: 32,
  large: 48,
};

// Espessura do traço por tamanho (CSS web: --loading-stroke 2/3/4).
const STROKE_PX: Record<LoadingSize, number> = {
  small: 2,
  medium: 3,
  large: 4,
};

/**
 * Tokens fora do M3 (`warning`/`info`/`success`/`quaternary`) seguem o
 * mapeamento do CSS web: warning→error, info→secondary,
 * success/quaternary→tertiary. Se o tema (ou o mapping) não resolver,
 * a string da própria prop é usada como literal de cor — cobre o caso
 * de o consumidor passar um hex.
 */
const WEB_COLOR_ALIAS: Partial<Record<LoadingColor, string>> = {
  quaternary: "tertiary",
  warning: "error",
  info: "secondary",
  success: "tertiary",
};

function useLoadingColor(color: LoadingColor, theme: object | undefined): string {
  return React.useMemo(() => {
    const resolved = resolveThemeColor(theme ?? {}, color)
      ?? resolveThemeColor(theme ?? {}, WEB_COLOR_ALIAS[color] ?? color);
    return resolved ?? color; // fallback: usa o token como literal (ex.: hex)
  }, [color, theme]);
}

/** Animação de pulso 0→1→0 contínua com atraso escalonado por índice. */
function usePulseLoop(durationMs: number, delayMs: number): Animated.Value {
  const value = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    const half = durationMs / 2;
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(value, {
          toValue: 1,
          duration: half,
          delay: delayMs,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          toValue: 0,
          duration: half,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [value, durationMs, delayMs]);
  return value;
}

interface DotsProps {
  size: number;
  stroke: number;
  color: string;
}

const DOTS = React.memo(function Dots({ size, stroke, color }: DotsProps) {
  const values = React.useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  React.useEffect(() => {
    const animations = values.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: 480,
            delay: index * 150,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 480,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ),
    );
    animations.forEach((animation) => animation.start());
    return () => animations.forEach((animation) => animation.stop());
  }, [values]);

  const dotSize = Math.max(6, stroke);

  return (
    <RNView style={{ flexDirection: "row", alignItems: "center", width: size, justifyContent: "center", gap: Math.round(stroke * 1.5) }}>
      {values.map((value, index) => (
        <Animated.View
          key={index}
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: color,
            opacity: value.interpolate({
              inputRange: [0, 1],
              outputRange: [0.4, 1],
            }),
            transform: [
              {
                scale: value.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.6, 1],
                }),
              },
            ],
          }}
        />
      ))}
    </RNView>
  );
});

interface BarsProps {
  size: number;
  stroke: number;
  color: string;
}

const BARS = React.memo(function Bars({ size, stroke, color }: BarsProps) {
  const values = React.useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  React.useEffect(() => {
    const animations = values.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: 500,
            delay: index * 160,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ),
    );
    animations.forEach((animation) => animation.start());
    return () => animations.forEach((animation) => animation.stop());
  }, [values]);

  const barWidth = Math.max(4, stroke);

  return (
    <RNView style={{ flexDirection: "row", alignItems: "flex-end", height: size, width: size, justifyContent: "center", gap: Math.round(stroke * 1.2) }}>
      {values.map((value, index) => (
        <Animated.View
          key={index}
          style={{
            width: barWidth,
            height: "100%",
            borderRadius: 2,
            backgroundColor: color,
            opacity: value.interpolate({
              inputRange: [0, 1],
              outputRange: [0.5, 1],
            }),
            transform: [
              {
                scaleY: value.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.35, 1],
                }),
              },
            ],
          }}
        />
      ))}
    </RNView>
  );
});

interface PulseProps {
  size: number;
  color: string;
}

const PULSE = React.memo(function Pulse({ size, color }: PulseProps) {
  const value = usePulseLoop(1400, 0);
  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        transform: [
          {
            scale: value.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1.15],
            }),
          },
        ],
      }}
    />
  );
});

/**
 * Loading — espelhamento RN do Loading web. `overlay`/`solid` cobrem a
 * tela inteira (`absoluteFill`) com fundo do tema e o indicador centralizado.
 *
 * @example
 * ```tsx
 * <Loading size="large" color="primary" label="Carregando..." />
 * <Loading solid overlay />
 * ```
 */
export const Loading = React.memo(function Loading({
  type = "spinner",
  size = "medium",
  color = "primary",
  label,
  overlay = false,
  solid = false,
}: LoadingProps) {
  const theme = useThemeOptional()?.theme as object | undefined;
  const accent = useLoadingColor(color, theme);

  const isSolid = solid === true || typeof solid === "object";
  // Precedência idêntica ao web: com `solid`, o modo overlay é ignorado.
  const isOverlay = !isSolid && (overlay === true || typeof overlay === "object");
  const isFullscreen = isSolid || isOverlay;

  const overlayOpacity =
    typeof overlay === "object" ? overlay.opacity ?? 0.7 : 0.7;

  // Nome de tema OU literal de cor (hex) — tenta resolver no tema primeiro.
  const resolveBg = React.useCallback(
    (name: string | undefined, fallbackToken: string): string => {
      if (!name) {
        return resolveThemeColor(theme ?? {}, fallbackToken) ?? "#ffffff";
      }
      return resolveThemeColor(theme ?? {}, name) ?? name;
    },
    [theme],
  );

  const solidColor = resolveBg(
    typeof solid === "object" ? solid.color : undefined,
    "surface",
  );
  const overlayColor = resolveBg(
    typeof overlay === "object" ? overlay.color : undefined,
    "surface",
  );

  const sizePx = SIZE_PX[size];
  const strokePx = STROKE_PX[size];

  const renderAnimation = () => {
    switch (type) {
      case "dots":
        return <DOTS size={sizePx} stroke={strokePx} color={accent} />;
      case "bars":
        return <BARS size={sizePx} stroke={strokePx} color={accent} />;
      case "ring":
        // Sem arcos desenhados em RN puro (ActivityIndicator não expõe
        // strokeWidth): o spinner nativo é a aproximação mais performática.
        return (
          <ActivityIndicator
            size={size === "medium" ? sizePx : size}
            color={accent}
          />
        );
      case "pulse":
        return <PULSE size={sizePx} color={accent} />;
      case "spinner":
      default:
        return (
          <ActivityIndicator
            size={size === "medium" ? sizePx : size}
            color={accent}
          />
        );
    }
  };

  const indicator = (
    <RNView
      style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? "Carregando"}
    >
      {renderAnimation()}
      {label != null && (
        <RNText
          style={{
            fontSize: 14,
            fontWeight: "500",
            color: resolveThemeColor(theme ?? {}, "onSurface") ?? "#1d1b20",
          }}
        >
          {label}
        </RNText>
      )}
    </RNView>
  );

  const rootStyle: StyleProp<ViewStyle> = isFullscreen
    ? { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }
    : { alignSelf: "flex-start" };

  if (isFullscreen) {
    return (
      <RNView style={[StyleSheet.absoluteFill, { zIndex: 9999 }]} accessibilityViewIsModal>
        {/* Camada de fundo separada: a opacidade do scrim não afeta o indicador. */}
        <RNView
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: isSolid ? solidColor : overlayColor,
              ...(isOverlay ? { opacity: overlayOpacity } : {}),
            },
          ]}
        />
        <RNView
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {indicator}
        </RNView>
      </RNView>
    );
  }

  return indicator;
});