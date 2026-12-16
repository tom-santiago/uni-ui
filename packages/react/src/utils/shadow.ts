import type { ShadowProps } from "uni-ui-core";

/**
 * Resolves the `shadow` prop (ShadowProps | string) into a `box-shadow`
 * value ready to be applied via CSS custom property.
 *
 * Rules:
 * - `ShadowProps.theme === "none"` -> `"none"` (removes the shadow).
 * - `ShadowProps.theme` present -> `var(--shadow-{theme})` (other fields ignored).
 * - `ShadowProps` without `theme` -> builds `box-shadow` from position/blur/opacity/spread/inset.
 * - String `"none"` (case-insensitive) -> `"none"` (removes the shadow).
 * - Named string ("sm" | "md" | "lg", case-insensitive) -> `var(--shadow-{key})`.
 * - Numeric string ("99") -> `var(--shadow-99)`.
 * - CSS string -> passed through as-is.
 * - `undefined`/`null` -> `undefined` (CSS uses the fallback).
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
