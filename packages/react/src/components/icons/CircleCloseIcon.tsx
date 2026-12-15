"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type CircleCloseIconProps = StrokeIconProps;

/**
 * Ícone "CircleCloseIcon" — cancelar/fechar — estilo Material 3.
 *
 * @example <CircleCloseIcon />
 */
export function CircleCloseIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </BaseSvg>
  );
}
