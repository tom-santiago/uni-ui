"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ChevronDownIconProps = StrokeIconProps;

/**
 * Ícone "ChevronDownIcon" — estilo Material 3.
 *
 * @example <ChevronDownIcon />
 */
export function ChevronDownIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <path d="M6 9l6 6 6-6" />
    </BaseSvg>
  );
}
