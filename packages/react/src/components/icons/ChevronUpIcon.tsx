"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ChevronUpIconProps = StrokeIconProps;

/**
 * Ícone "ChevronUpIcon" — chevron para cima — estilo Material 3.
 *
 * @example <ChevronUpIcon />
 */
export function ChevronUpIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <path d="M18 15l-6-6-6 6" />
    </BaseSvg>
  );
}
