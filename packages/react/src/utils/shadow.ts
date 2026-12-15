import type { ShadowProps } from "uni-ui-core";

/**
 * Resolve a prop `shadow` (ShadowProps | string) em um valor de `box-shadow`
 * pronto para ser aplicado via CSS custom property.
 *
 * Regras:
 * - `ShadowProps.theme === "none"` → `"none"` (remove a sombra).
 * - `ShadowProps.theme` presente → `var(--shadow-{theme})` (ignora os demais campos).
 * - `ShadowProps` sem `theme` → monta `box-shadow` a partir de position/blur/opacity/spread/inset.
 * - String `"none"` (case-insensitive) → `"none"` (remove a sombra).
 * - String nomeada ("sm" | "md" | "lg", case-insensitive) → `var(--shadow-{key})`.
 * - String numérica ("99") → `var(--shadow-99)`.
 * - String CSS → valor direto.
 * - `undefined`/`null` → `undefined` (o CSS usa o fallback).
 */
export function resolveShadow(
  shadow: ShadowProps | string | undefined | null,
): string | undefined {
  if (shadow == null) return undefined;

  if (typeof shadow === "string") {
    const key = shadow.trim().toLowerCase();
    if (key === "none") return "none";
    if (key === "sm" || key === "md" || key === "lg") {
      return `var(--shadow-${key})`;
    }
    if (/^\d+$/.test(key)) return `var(--shadow-${key})`;
    return shadow;
  }

  // ShadowProps
  if (shadow.theme) {
    if (shadow.theme === "none") return "none";
    return `var(--shadow-${shadow.theme})`;
  }

  const offsetX = shadow.position?.horizontal ?? 0;
  const offsetY = shadow.position?.vertical ?? 0;
  const inset = shadow.inset ? "inset " : "";
  return `${inset}${offsetX}px ${offsetY}px ${shadow.blur ?? 8}px ${
    shadow.spread ?? 0
  }px rgba(0, 0, 0, ${shadow.opacity ?? 0.16})`;
}
