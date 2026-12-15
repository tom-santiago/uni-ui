"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type CloseIconProps = StrokeIconProps;

/**
 * Ícone "CloseIcon" — fechar/limpar — estilo Material 3.
 *
 * @example <CloseIcon />
 */
export function CloseIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </BaseSvg>
  );
}
