"use client";

import { BaseSvg } from "./BaseSvg";
import type { VariantIconProps } from "./BaseSvg";

export type ErrorIconProps = VariantIconProps;

/**
 * "ErrorIcon" — circle with exclamation mark.
 *
 * M3 filled/outline pair in a single component:
 * `variant="solid"` (default) = filled glyph; `variant="outline"` =
 * circle + exclamation drawn with strokes (M3 draws the outline with
 * dedicated shapes, not a stroke of the solid glyph).
 *
 * @example <ErrorIcon variant="outline" />
 */
export function ErrorIcon({ variant = "solid", ...props }: VariantIconProps) {
  if (variant === "outline") {
    return (
      <BaseSvg {...props}>
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="7" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </BaseSvg>
    );
  }
  return (
    <BaseSvg variant="solid" {...props}>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
    </BaseSvg>
  );
}
