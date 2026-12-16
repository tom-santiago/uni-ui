"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ChevronRightIconProps = StrokeIconProps;

/**
 * "ChevronRightIcon" — Material 3 style.
 *
 * @example <ChevronRightIcon />
 */
export function ChevronRightIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <path d="M9 18l6-6-6-6" />
    </BaseSvg>
  );
}
