"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowBackIconProps = StrokeIconProps;

/**
 * "ArrowBackIcon" — left-pointing arrow — Material 3 style.
 *
 * @example <ArrowBackIcon />
 */
export function ArrowBackIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </BaseSvg>
  );
}
