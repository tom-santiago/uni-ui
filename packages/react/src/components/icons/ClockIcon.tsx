"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ClockIconProps = StrokeIconProps;

/**
 * Ícone "ClockIcon" — estilo Material 3.
 *
 * @example <ClockIcon />
 */
export function ClockIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </BaseSvg>
  );
}
