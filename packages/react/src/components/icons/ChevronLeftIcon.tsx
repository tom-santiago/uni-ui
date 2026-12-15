"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ChevronLeftIconProps = StrokeIconProps;

/**
 * Ícone "ChevronLeftIcon" — estilo Material 3.
 *
 * @example <ChevronLeftIcon />
 */
export function ChevronLeftIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <path d="M15 18l-6-6 6-6" />
    </BaseSvg>
  );
}
