"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowUpIconProps = StrokeIconProps;

/**
 * "ArrowUpIcon" — up arrow (shaft + head) — Material 3 style.
 *
 * @example <ArrowUpIcon />
 */
export function ArrowUpIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="6 11 12 5 18 11" />
    </BaseSvg>
  );
}
