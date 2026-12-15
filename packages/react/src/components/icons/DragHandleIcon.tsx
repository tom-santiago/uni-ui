"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type DragHandleIconProps = StrokeIconProps;

/**
 * Ícone "DragHandleIcon" — alça de arrastar (duas barras) — estilo Material 3.
 *
 * @example <DragHandleIcon />
 */
export function DragHandleIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
    </BaseSvg>
  );
}
