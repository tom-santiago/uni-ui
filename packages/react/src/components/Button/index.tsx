"use client";

import React from "react";
import styles from "./Button.module.css";
import type { DimensionProps } from "uni-ui-core";
import { useFormContext } from "../../contexts/FormContext";
import { getTypographyClass, getShapeClass } from "../../utils/sizeClasses";
import { resolveDimensionStyle } from "../../utils/dimension";
import { resolveM3ColorPair } from "../../utils/color";
import type { PaddingSizeNamesTypes } from "uni-ui-core";
import type { ColorNamesTypes } from "uni-ui-core";

export type ButtonTypesNames = "submit" | "reset" | "button";
export type ButtonVariantNamesTypes =
  | "elevated"
  | "filled"
  | "tonal"
  | "outlined"
  | "text";

export interface ButtonProps {
  variant?: ButtonVariantNamesTypes;
  dimension?: DimensionProps;
  disabled?: boolean;
  label: React.ReactNode;
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  type?: ButtonTypesNames;
}

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

// Duração total da onda (ms); controlada via Web Animations API
const RIPPLE_DURATION_MS = 900;

// Escala inicial da onda (0–1): o círculo nasce menor no ponto do clique e
// cresce até scale(1), cobrindo todo o botão.
const RIPPLE_START_SCALE = 0.1;

// Keyframes da onda: nasce menor com opacidade 0.3, cresce cobrindo o botão
// e termina transparente (equivalente à antiga keyframe `uni-ripple` no CSS)
const RIPPLE_KEYFRAMES: Keyframe[] = [
  { transform: `scale(${RIPPLE_START_SCALE})`, opacity: 0.3 },
  { transform: "scale(1)", opacity: 0.25, offset: 0.7 },
  { transform: "scale(1)", opacity: 0 },
];

const RIPPLE_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const Button = React.memo(function Button({
  label,
  disabled = false,
  loading = false,
  onClick,
  className = "",
  dimension,
  variant = "filled",
  color = "primary",
  leftIcon,
  rightIcon,
  type = "button",
  padding = "extra_small",
}: ButtonProps) {
  const formContext = useFormContext();
  // Dentro de um Form apenas o botão de submit amarra à validade agregada;
  // cancelar/limpar/excluir não têm relação com a validação do form.
  // Fora de Form (sem contexto), o botão nunca é bloqueado pela validade.
  const isDisabled =
    disabled ||
    (type === "submit" && Boolean(formContext) && !formContext?.isValid);
  // Loading mantem as cores da variante, mas bloqueia interacao
  const isBusy = isDisabled || loading;

  // Ref espelhando isBusy para handlers estáveis (React.memo + useCallback)
  const isBusyRef = React.useRef(isBusy);
  React.useEffect(() => {
    isBusyRef.current = isBusy;
  }, [isBusy]);

  // Cor da variante (padrao Button): qualquer token de ColorNamesTypes vira
  // variavel CSS --btn-bg/--btn-fg, consumida pelo container/state layers.
  // Filled/tonal consomem o par de contraste; outlined/text usam o padrao do CSS.
  const styleVars = React.useMemo<React.CSSProperties>(() => {
    const isColorVariant = variant === "filled" || variant === "tonal";
    const pair = isColorVariant ? resolveM3ColorPair(color, variant === "tonal") : null;
    return {
      ...resolveDimensionStyle(dimension ?? {}),
      ...(pair
        ? {
            "--btn-bg": pair.bg,
            "--btn-fg": pair.fg,
            "--btn-hover": pair.fg,
          }
        : {}),
    };
  }, [color, variant, dimension?.height, dimension?.width]);

  const classes = React.useMemo(
    () =>
      [
        styles.container,
        variant === "elevated" && styles.elevated,
        variant === "outlined" && styles.outlined,
        variant === "text" && styles.textBtn,
        `padding-${padding}`,
        getTypographyClass(padding),
        getShapeClass(padding),
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [variant, padding, className],
  );

  const [ripples, setRipples] = React.useState<RippleItem[]>([]);
  const rippleIdRef = React.useRef(0);
  // Animações ativas por id de ripple; a remoção acontece no `onfinish`
  // (sem timers acumulando) e o cleanup do ref cancela ao desmontar
  const rippleAnimsRef = React.useRef(new Map<number, Animation>());

  React.useEffect(
    () => () => {
      rippleAnimsRef.current.forEach((animation) => animation.cancel());
      rippleAnimsRef.current.clear();
    },
    [],
  );

  const removeRipple = React.useCallback((id: number) => {
    setRipples((current) => current.filter((item) => item.id !== id));
    rippleAnimsRef.current.delete(id);
  }, []);

  // Cria uma onda no ponto indicado (ou no centro, usado pelo teclado)
  const addRipple = React.useCallback(
    (element: HTMLElement, clientX?: number, clientY?: number) => {
      if (isBusyRef.current || prefersReducedMotion()) return;

      const rect = element.getBoundingClientRect();
      const x = clientX != null ? clientX - rect.left : rect.width / 2;
      const y = clientY != null ? clientY - rect.top : rect.height / 2;

      // Raio ate o canto mais distante do ponto do clique, para a onda cobrir todo o botao
      const radius = Math.hypot(
        Math.max(x, rect.width - x),
        Math.max(y, rect.height - y),
      );

      const id = rippleIdRef.current++;
      setRipples((current) => [
        ...current,
        { id, x: x - radius, y: y - radius, size: radius * 2 },
      ]);
    },
    [],
  );

  // Ref do <span> do ripple: inicia a animação (WAAPI) ao montar e
  // cancela ao desmontar
  const rippleRefCallback = React.useCallback(
    (id: number) => (element: HTMLSpanElement | null) => {
      const existing = rippleAnimsRef.current.get(id);
      if (!element) {
        existing?.cancel();
        rippleAnimsRef.current.delete(id);
        return;
      }
      if (existing) return;

      const animation = element.animate(RIPPLE_KEYFRAMES, {
        duration: RIPPLE_DURATION_MS,
        easing: RIPPLE_EASING,
        fill: "forwards",
      });
      animation.onfinish = () => removeRipple(id);
      rippleAnimsRef.current.set(id, animation);
    },
    [removeRipple],
  );

  // A onda sempre roda o ciclo completo (900ms) e se remove no onfinish;
  // o encolher-ao-soltar do M3 foi removido por causar flash visual no
  // clique rápido (fim da animação em modo reverso).

  // Cancelamento de gesto (ex.: scroll no touch): remove a onda imediatamente
  const handlePointerCancel = React.useCallback(() => {
    rippleAnimsRef.current.forEach((animation) => animation.cancel());
    rippleAnimsRef.current.clear();
    setRipples([]);
  }, []);

  const handlePointerDown = React.useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (isBusyRef.current) return;
      addRipple(event.currentTarget, event.clientX, event.clientY);
    },
    [addRipple],
  );

  // M3: teclado (Enter/espaco) tambem produz ripple, no centro do botao
  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (isBusyRef.current) return;
      if (event.key === "Enter" || event.key === " ") {
        addRipple(event.currentTarget);
      }
    },
    [addRipple],
  );

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (isBusyRef.current) return;
      onClick?.(event);
    },
    [onClick],
  );

  return (
    <button
      className={classes}
      style={styleVars}
      aria-disabled={isBusy || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      type={type}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          ref={rippleRefCallback(ripple.id)}
          aria-hidden="true"
          className={styles.ripple}
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
        />
      ))}
      <span className={styles.content}>
        {loading ? (
          <span className={styles.spinner} aria-hidden="true" />
        ) : (
          leftIcon && <span className={styles.icon}>{leftIcon}</span>
        )}
        <span className={styles.label}>{label}</span>
        {rightIcon && !loading && (
          <span className={styles.icon}>{rightIcon}</span>
        )}
      </span>
    </button>
  );
});
