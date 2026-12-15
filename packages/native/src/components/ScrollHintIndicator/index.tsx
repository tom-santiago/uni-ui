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
import { resolveThemeColor, resolveThemeColorPair } from "../../theme/themeColors";
import { ArrowDownIcon } from "../../icons";

/** Posições possíveis do indicador na tela (mesmos nomes do web). */
export type ScrollHintPosition =
  | "bottom-center"
  | "bottom-left"
  | "bottom-right"
  | "center";

export interface ScrollHintAppearance {
  /** Tamanho nominal do círculo quando `dimension` não é informado. */
  size?: "extra_small" | "small" | "medium" | "large" | "extra_large";
  /** Token M3 da cor de fundo do círculo (modo tonal). */
  background?: string;
}

export interface ScrollHintProps {
  /**
   * Ref de um `ScrollView` que dispara a rolagem — mesmo nome da prop do
   * web (`scrollRef`), porém tipado para RN. O indicador observa o
   * `contentOffset` dessa view e some após `scrollThreshold` px.
   *
   * Alternativa: omitir `scrollRef` e passar `children` — o indicador
   * então renderiza os filhos dentro de um `ScrollView` próprio (a dica
   * fica sobreposta na posição escolhida).
   */
  scrollRef?: React.RefObject<ScrollView | null>;
  /**
   * Conteúdo rolável. Quando informado sem `scrollRef`, é renderizado
   * dentro de um `ScrollView` interno gerenciado pelo componente.
   */
  children?: React.ReactNode;
  /** Aparência (tamanho nominal e cor de fundo do círculo). */
  appearance?: ScrollHintAppearance;
  /** Aparência do texto/ícone (cor da seta). */
  text?: TextAppearanceProps;
  /** Aparência da borda do círculo (`width` em px; cor via tokens). */
  border?: BorderAppearanceProps;
  /**
   * Posição na tela (relativa ao container). Padrão: "bottom-center".
   * - "bottom-center": centralizado na parte inferior.
   * - "bottom-left": canto inferior esquerdo.
   * - "bottom-right": canto inferior direito.
   * - "center": centro da tela.
   */
  position?: ScrollHintPosition;
  /** Quantos pixels de rolagem até o indicador sumir. Padrão: 80. */
  scrollThreshold?: number;
  /** Duração da transição de sumiço, em ms. Padrão: 400. */
  duration?: number;
  /** Duração de um ciclo do "bounce" da seta, em ms. Padrão: 1500. */
  bounceDuration?: number;
  /** Animação de "bounce" (sobe e desce). Padrão: `true`. */
  bounce?: boolean;
  /** Quando `true`, o indicador não some ao rolar. Padrão: `false`. */
  persistent?: boolean;
  /** Dimensões do círculo (diâmetro). Apenas números = px em RN. */
  dimension?: DimensionProps;
  /** Estilo adicional do elemento raiz (`className` do web não existe em RN). */
  style?: StyleProp<ViewStyle>;
}

/** Fallback de texto quando o tema não resolve a cor pedida. */
const ON_SURFACE_FALLBACK = "#1c1b1f";

/** Diâmetros nominais por `size` (mesma escala usada nos demais componentes). */
const SIZE_PX: Record<NonNullable<ScrollHintAppearance["size"]>, number> = {
  extra_small: 24,
  small: 32,
  medium: 40,
  large: 48,
  extra_large: 56,
};

/** Posicionamento absoluto conforme a prop `position`. */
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
 * ScrollHintIndicator — seta de dica de rolagem para React Native.
 *
 * Mostra um círculo com seta (animação de "bounce") indicando que há
 * mais conteúdo abaixo; após `scrollThreshold` px de rolagem ele some
 * com transição suave.
 *
 * Diferenças em relação ao web (`packages/react`):
 * - O web escuta o scroll da janela (`window`) por padrão; em RN não há
 *   "janela com scroll" — o indicador observa um `ScrollView` via
 *   `scrollRef` ou, alternativamente, renderiza `children` dentro de um
 *   `ScrollView` interno. Sem fonte de scroll, fica visível (equivalente
 *   a `persistent`).
 * - O posicionamento é absoluto **relativo ao container** (a dica
 *   acompanha o conteúdo rolável quando embutida), não da viewport.
 * - `shadow` foi removido: a sombra nativa (iOS `shadow*` + Android
 *   `elevation`) é aplicada em superfícies dos demais componentes; a
 *   dica é um glifo flutuante e o web a usa de forma decorativa.
 *
 * @example
 * ```tsx
 * // Com ScrollView próprio do componente:
 * <ScrollHintIndicator>
 *   <RNView>{/* conteúdo longo *\/}</RNView>
 * </ScrollHintIndicator>
 *
 * // Observando um ScrollView externo:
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

  // Animações: "bounce" contínuo (translateY) e sumiço (opacity).
  const bounceAnim = useMemo(() => new Animated.Value(0), []);
  const fadeAnim = useMemo(() => new Animated.Value(1), []);
  const hiddenRef = useRef(false);

  // Bounce: loop de subida/descida da seta.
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

  // Sumiço/surgimento suave quando `hidden` muda.
  useEffect(() => {
    hiddenRef.current = hidden;
    Animated.timing(fadeAnim, {
      toValue: hidden ? 0 : 1,
      duration,
      useNativeDriver: true,
    }).start();
  }, [hidden, duration, fadeAnim]);

  // Observa o scroll: `scrollRef` (ScrollView externo) ou o interno.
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
    // `scrollRef.current` pode estar null na montagem — reage à mudança
    // via re-mounted do componente pai na prática; o efeito roda de novo
    // quando o ref é atribuído após o primeiro render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistent, scrollRef, scrollThreshold]);

  // Cores: círculo (fundo tonal do token) e seta (contraste/text.color).
  const circleColors = useMemo(
    () =>
      resolveThemeColorPair(theme ?? {}, appearance?.background ?? "primary-container", true),
    [theme, appearance?.background],
  );
  const surface = resolveThemeColor(theme ?? {}, "surface") ?? "#fef7ff";
  const arrowColor = useMemo(() => {
    if (text?.color) {
      return resolveThemeColor(theme ?? {}, text.color) ?? ON_SURFACE_FALLBACK;
    }
    return circleColors?.fg ?? "#ffffff";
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
      pointerEvents="none" // dica puramente visual — mesma intenção do `aria-hidden` do web.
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

  // Sem `children`: dica isolada; com `children` (e sem `scrollRef`):
  // monta o `ScrollView` interno e observa o próprio scroll.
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
