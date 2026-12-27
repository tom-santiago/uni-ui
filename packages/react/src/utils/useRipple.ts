import React from "react";

/** A ripple circle rendered at a click/keyboard point inside the button. */
export interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

// Total ripple duration (ms); controlled via Web Animations API
export const RIPPLE_DURATION_MS = 900;

// Initial ripple scale (0–1): the circle starts smaller at the click point
// and grows to scale(1), covering the whole button.
export const RIPPLE_START_SCALE = 0.1;

// Ripple keyframes: starts smaller with 0.3 opacity, grows to cover the
// button and ends transparent (equivalent to the old `uni-ripple` CSS keyframe)
export const RIPPLE_KEYFRAMES: Keyframe[] = [
  { transform: `scale(${RIPPLE_START_SCALE})`, opacity: 0.3 },
  { transform: "scale(1)", opacity: 0.25, offset: 0.7 },
  { transform: "scale(1)", opacity: 0 },
];

export const RIPPLE_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Shared M3 ripple logic (Web Animations API) for interactive components
 * (Button, ButtonIcon, ...).
 *
 * - `addRipple` spawns a ripple at the given point (or at the center, used
 *   by keyboard activation);
 *   each ripple runs the full cycle (900ms) and removes itself on
 *   `onfinish` (no accumulating timers);
 * - `cancelRipples` clears everything (pointer cancel/unmount);
 * - ripples are never created when busy or under prefers-reduced-motion.
 *
 * @param isBusyRef ref mirroring the "must not ripple" state for stable handlers.
 */
export function useRipple(isBusyRef: React.RefObject<boolean>) {
  const [ripples, setRipples] = React.useState<RippleItem[]>([]);
  const rippleIdRef = React.useRef(0);
  // Active animations by ripple id; removal happens in `onfinish`
  // (no accumulating timers) and the ref cleanup cancels on unmount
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

  // Creates a ripple at the given point (or at the center, used by keyboard)
  const addRipple = React.useCallback(
    (element: HTMLElement, clientX?: number, clientY?: number) => {
      if (isBusyRef.current || prefersReducedMotion()) return;

      const rect = element.getBoundingClientRect();
      const x = clientX != null ? clientX - rect.left : rect.width / 2;
      const y = clientY != null ? clientY - rect.top : rect.height / 2;

      // Radius to the farthest corner from the click point, so the ripple covers the whole button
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
    [isBusyRef],
  );

  // Ripple <span> ref: starts the animation (WAAPI) on mount and
  // cancels on unmount
  const rippleRefCallback = React.useCallback(
    (id: number) => (element: HTMLElement | null) => {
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

  // Gesture cancellation (e.g. touch scroll): removes the ripple immediately
  const cancelRipples = React.useCallback(() => {
    rippleAnimsRef.current.forEach((animation) => animation.cancel());
    rippleAnimsRef.current.clear();
    setRipples([]);
  }, []);

  return { ripples, addRipple, rippleRefCallback, cancelRipples };
}