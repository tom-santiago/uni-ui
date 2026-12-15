"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type InfoIconProps = StrokeIconProps;

/**
 * Ícone "InfoIcon" — informação — estilo Material 3.
 *
 * @example <InfoIcon />
 */
export function InfoIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </BaseSvg>
  );
}
