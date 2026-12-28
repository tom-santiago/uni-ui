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
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor } from "../../theme/themeColors";

/**
 * Loading — loading indicator, same API as web Loading.
 *
 * Animation types:
 * - `spinner` (default): native `ActivityIndicator`.
 * - `dots`: three dots pulsing in sequence (`Animated`).
 * - `bars`: three vertical bars pulsing in sequence (`Animated`).
 * - `ring`: ring — approximation via `ActivityIndicator` with thickness.
 * - `pulse`: circle that grows and shrinks (`Animated`).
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
  /** Overlay background color (theme name or color literal). Default: theme background color. */
  color?: string;
  /** Background opacity (0 to 1). Default: 0.7. */
  opacity?: number;
}

export interface LoadingSolidConfig {
  /** Solid background color (theme name or color literal). Default: theme background color. */
  color?: string;
}

export interface LoadingProps {
  /** Animation type. Default: `"spinner"`. */
  type?: LoadingType;
  /** Indicator size. Default: `"medium"`. */
  size?: LoadingSize;
  /** Accent color. Default: `"primary"`. */
  color?: LoadingColor;
  /** Optional text shown next to the indicator. */
  label?: string;
  /**
   * When `true`, fills the whole screen with a semi-transparent
   * background. Also accepts `{ color?: string; opacity?: number }`.
   * With `solid`, `solid` wins. Default: `false`.
   */
  overlay?: boolean | LoadingOverlayConfig;
  /**
   * When `true`, fills the whole screen with a solid background.
   * Also accepts `{ color?: string }`. Default: `false`.
   */
  solid?: boolean | LoadingSolidConfig;
  // Note: web's `className` was removed — RN has no CSS classes.
}

// Indicator diameter in px per size (mirrors web CSS: 20/32/48).
const SIZE_PX: Record<LoadingSize, number> = {
  small: 20,
  medium: 32,
  large: 48,
};

// Stroke thickness per size (web CSS: --loading-stroke 2/3/4).
const STROKE_PX: Record<LoadingSize, number> = {
  small: 2,
  medium: 3,
  large: 4,
};

/**
 * Non-M3 tokens (`warning`/`info`/`success`/`quaternary`) follow the web
 * CSS mapping: warning→error, info→secondary,
 * success/quaternary→tertiary. If the theme (or the mapping) does not
 * resolve, the prop string itself is used as a color literal — covers
 * the case of the consumer passing a hex.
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
    return resolved ?? color; // fallback: use the token as a literal (e.g. hex)
  }, [color, theme]);
}

/** Continuous 0→1→0 pulse animation with staggered delay per index. */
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
 * Loading — RN mirror of web Loading. `overlay`/`solid` cover the whole
 * screen (`absoluteFill`) with a theme background and a centered
 * indicator.
 *
 * @example
 * ```tsx
 * <Loading size="large" color="primary" label="Loading..." />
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
  // Same precedence as web: with `solid`, overlay mode is ignored.
  const isOverlay = !isSolid && (overlay === true || typeof overlay === "object");
  const isFullscreen = isSolid || isOverlay;

  const overlayOpacity =
    typeof overlay === "object" ? overlay.opacity ?? 0.7 : 0.7;

  // Theme name OR color literal (hex) — tries to resolve in the theme first.
  // Both call sites use "surface" as the fallback token, so the hardcoded
  // fallback matches it.
  const resolveBg = React.useCallback(
    (name: string | undefined, fallbackToken: string): string => {
      if (!name) {
        return (
          resolveThemeColor(theme ?? {}, fallbackToken) ?? LIGHT.surface
        );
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
        // No drawn arcs in pure RN (ActivityIndicator does not expose
        // strokeWidth): the native spinner is the most performant approximation.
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
      accessibilityLabel={label ?? "Loading"}
    >
      {renderAnimation()}
      {label != null && (
        <RNText
          style={{
            fontSize: 14,
            fontWeight: "500",
            color: resolveThemeColor(theme ?? {}, "onSurface") ?? LIGHT.onSurface,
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
        {/* Separate background layer: the scrim opacity does not affect the indicator. */}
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