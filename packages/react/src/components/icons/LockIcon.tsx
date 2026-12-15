"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type LockIconProps = StrokeIconProps;

/**
 * Ícone "LockIcon" — cadeado — estilo Material 3.
 *
 * @example <LockIcon />
 */
export function LockIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </BaseSvg>
  );
}
