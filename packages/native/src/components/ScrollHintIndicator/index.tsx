import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  View as RNView,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  type BorderAppearanceProps,
  type DimensionProps,
  type TextAppearanceProps,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";
import { ArrowDownIcon } from "../../icons";

/** Possible indicator positions on screen (same names as the web). */
export type ScrollHintPosition =
  | "bottom-center"
  | "bottom-left"
  | "bottom-right"
  | "center";

export interface ScrollHintAppearance {
  /** Nominal circle size when `dimension` is not provided. */
  size?: "extra_small" | "small" | "medium" | "large" | "extra_large";
  /** M3 token for the circle background color (tonal mode). */
  background?: string;
}

export interface ScrollHintProps {
  /**
   * Ref of the `ScrollView` that scrolls — same prop name as the web
   * (`scrollRef`), typed for RN. The indicator watches that view's
   * `contentOffset` and disappears after `scrollThreshold` px.
   *
   * Alternative: omit `scrollRef` and pass `children` — the indicator
   * then renders the children inside its own `ScrollView` (the hint
   * overlays at the chosen position).
   */
  scrollRef?: React.RefObject<ScrollView | null>;
  /**
   * Scrollable content. When provided without `scrollRef`, it is
   * rendered inside an internal `ScrollView` managed by the component.
   */
  children?: React.ReactNode;
  /** Appearance (nominal size and background color of the circle). */
  appearance?: ScrollHintAppearance;
  /** Text/icon appearance (arrow color). */
  text?: TextAppearanceProps;
  /** Circle border appearance (`width` in px; color via tokens). */
  border?: BorderAppearanceProps;
  /**
   * Position on screen (relative to the container). Default: "bottom-center".
   * - "bottom-center": centered at the bottom.
   * - "bottom-left": bottom-left corner.
   * - "bottom-right": bottom-right corner.
   * - "center": screen center.
   */
  position?: ScrollHintPosition;
  /** How many pixels of scroll until the indicator disappears. Default: 80. */
  scrollThreshold?: number;
  /** Disappear transition duration, in ms. Default: 400. */
  duration?: number;
  /** Duration of one arrow "bounce" cycle, in ms. Default: 1500. */
  bounceDuration?: number;
  /** "Bounce" animation (up and down). Default: `true`. */
  bounce?: boolean;
  /** When `true`, the indicator does not disappear on scroll. Default: `false`. */
  persistent?: boolean;
  /** Circle dimensions (diameter). Numbers only = px in RN. */
  dimension?: DimensionProps;
  /** Additional root element style (the web's `className` does not exist in RN). */
  style?: StyleProp<ViewStyle>;
}

/** Text fallback when the theme does not resolve the requested color. */
const ON_SURFACE_FALLBACK = LIGHT.onSurface;

/** Nominal diameters per `size` (same scale used by the other components). */
const SIZE_PX: Record<NonNullable<ScrollHintAppearance["size"]>, number> = {
  extra_small: 24,
  small: 32,
  medium: 40,
  large: 48,
  extra_large: 56,
};

/** Absolute positioning per the `position` prop. */
function positionStyle(position: ScrollHintPosition): ViewStyle {
  switch (position) {
    case "bottom-left":
      return { position: "absolute", bottom: 16, left: 16 };
    case "bottom-right":
      return { position: "absolute", bottom: 16, right: 16 };
    case "center":
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
      };
    case "bottom-center":
    default:
      return {
        position: "absolute",
        bottom: 16,
        left: 0,
        right: 0,
        alignItems: "center",
      };
  }
}

/**
 * ScrollHintIndicator — scroll hint arrow for React Native.
 *
 * Shows a circle with an arrow ("bounce" animation) indicating there is
 * more content below; after `scrollThreshold` px of scrolling it fades
 * out with a smooth transition.
 *
 * Differences from the web (`packages/react`):
 * - The web listens to window (`window`) scroll by default; RN has no
 *   "scrollable window" — the indicator watches a `ScrollView` via
 *   `scrollRef` or, alternatively, renders `children` inside an internal
 *   `ScrollView`. Without a scroll source, it stays visible (equivalent
 *   to `persistent`).
 * - Positioning is absolute **relative to the container** (the hint
 *   follows the scrollable content when embedded), not the viewport.
 * - `shadow` was removed: the native shadow (iOS `shadow*` + Android
 *   `elevation`) is applied to surfaces of the other components; the
 *   hint is a floating glyph and the web uses it decoratively.
 *
 * @example
 * ```tsx
 * // With the component's own ScrollView:
 * <ScrollHintIndicator>
 *   <RNView>{/* long content *\/}</RNView>
 * </ScrollHintIndicator>
 *
 * // Watching an external ScrollView:
 * const ref = useRef<ScrollView>(null);
 * <ScrollView ref={ref}>...</ScrollView>
 * <ScrollHintIndicator scrollRef={ref} />
 * ```
 */
export const ScrollHintIndicator: React.FC<ScrollHintProps> = ({
  scrollRef,
  children,
  appearance,
  text,
  border,
  position = "bottom-center",
  scrollThreshold = 80,
  duration = 400,
  bounceDuration = 1500,
  bounce = true,
  persistent = false,
  dimension,
  style,
}) => {
  const themeCtx = useThemeOptional();
  const theme = themeCtx?.theme;
  const [hidden, setHidden] = useState(false);

  // Animations: continuous "bounce" (translateY) and fade-out (opacity).
  const bounceAnim = useMemo(() => new Animated.Value(0), []);
  const fadeAnim = useMemo(() => new Animated.Value(1), []);
  const hiddenRef = useRef(false);

  // Bounce: arrow up/down loop.
  useEffect(() => {
    if (!bounce || persistent) return;
    const half = bounceDuration / 2;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: half,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: half,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bounce, persistent, bounceDuration, bounceAnim]);

  // Smooth fade-out/in when `hidden` changes.
  useEffect(() => {
    hiddenRef.current = hidden;
    Animated.timing(fadeAnim, {
      toValue: hidden ? 0 : 1,
      duration,
      useNativeDriver: true,
    }).start();
  }, [hidden, duration, fadeAnim]);

  // Watches scroll: `scrollRef` (external ScrollView) or the internal one.
  useEffect(() => {
    if (persistent) return;
    const scrollable = scrollRef?.current as
      | {
          addListener: (
            type: "onScroll",
            handler: (event: { nativeEvent: { contentOffset: { y: number } } }) => void,
          ) => void;
          removeListener: (
            type: "onScroll",
            handler: (event: { nativeEvent: { contentOffset: { y: number } } }) => void,
          ) => void;
        }
      | null
      | undefined;
    if (!scrollable) return;

    const listener = (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      const top = event.nativeEvent.contentOffset.y;
      const next = top > scrollThreshold;
      if (next !== hiddenRef.current) setHidden(next);
    };
    scrollable.addListener("onScroll", listener);
    return () => scrollable.removeListener("onScroll", listener);
    // `scrollRef.current` may be null on mount — in practice it reacts
    // to changes via the parent component re-mounting; the effect runs
    // again when the ref is assigned after the first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistent, scrollRef, scrollThreshold]);

  // Colors: circle (tonal token background) and arrow (contrast/text.color).
  const circleColors = useMemo(
    () =>
      resolveThemeColorPair(theme ?? {}, appearance?.background ?? "primary-container", true),
    [theme, appearance?.background],
  );
  const surface = resolveThemeColor(theme ?? {}, "surface") ?? LIGHT.surface;
  const arrowColor = useMemo(() => {
    if (text?.color) {
      return resolveThemeColor(theme ?? {}, text.color) ?? ON_SURFACE_FALLBACK;
    }
    return circleColors?.fg ?? LIGHT.onPrimary;
  }, [theme, text?.color, circleColors]);

  const borderColor = useMemo(() => {
    if (!border?.color) return undefined;
    return resolveThemeColor(theme ?? {}, border.color);
  }, [theme, border?.color]);

  const size =
    (typeof dimension?.width === "number" && dimension.width) ||
    (typeof dimension?.height === "number" && dimension.height) ||
    SIZE_PX[appearance?.size ?? "medium"];

  const bounceTranslate = useMemo(
    () => bounceAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 8] }),
    [bounceAnim],
  );

  const indicator = (
    <RNView
      accessible={false}
      accessibilityRole="presentation"
      pointerEvents="none" // purely visual hint — same intent as the web's `aria-hidden`.
      style={[positionStyle(position), style]}
    >
      <Animated.View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: circleColors?.bg ?? surface,
            ...(typeof border?.width === "number"
              ? { borderWidth: border.width }
              : null),
            ...(borderColor ? { borderColor } : null),
            opacity: fadeAnim,
            transform: [{ translateY: bounce ? bounceTranslate : 0 }],
          },
        ]}
      >
        <ArrowDownIcon size={Math.round(size * 0.6)} color={arrowColor} />
      </Animated.View>
    </RNView>
  );

  // Without `children`: standalone hint; with `children` (and without
  // `scrollRef`): mounts the internal `ScrollView` and watches its scroll.
  if (children != null && !scrollRef) {
    return (
      <RNView style={styles.fill}>
        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.content}
          onScroll={(event) => {
            if (persistent) return;
            const top = event.nativeEvent.contentOffset.y;
            const next = top > scrollThreshold;
            if (next !== hiddenRef.current) setHidden(next);
          }}
        >
          {children}
        </ScrollView>
        {indicator}
      </RNView>
    );
  }

  return indicator;
};

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  content: {},
  circle: {
    justifyContent: "center",
    alignItems: "center",
  },
});
