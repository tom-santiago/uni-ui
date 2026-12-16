"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type CheckIconProps = StrokeIconProps;

/**
 * "CheckIcon" — checkmark — Material 3 style.
 *
 * @example <CheckIcon />
 */
export function CheckIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <polyline points="20 6 9 17 4 12" />
    </BaseSvg>
  );
}
