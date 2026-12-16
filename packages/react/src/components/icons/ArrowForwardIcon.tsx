"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowForwardIconProps = StrokeIconProps;

/**
 * "ArrowForwardIcon" — right-pointing arrow — Material 3 style.
 *
 * @example <ArrowForwardIcon />
 */
export function ArrowForwardIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </BaseSvg>
  );
}
