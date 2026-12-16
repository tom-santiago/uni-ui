"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ChevronDownIconProps = StrokeIconProps;

/**
 * "ChevronDownIcon" — Material 3 style.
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
