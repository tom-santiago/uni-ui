"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type MessagesIconProps = StrokeIconProps;

/**
 * "MessagesIcon" — messages — Material 3 style.
 *
 * @example <MessagesIcon />
 */
export function MessagesIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </BaseSvg>
  );
}
