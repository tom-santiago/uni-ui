"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type EditIconProps = StrokeIconProps;

/**
 * Ícone "EditIcon" — lápis (editar) — estilo Material 3.
 *
 * @example <EditIcon />
 */
export function EditIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </BaseSvg>
  );
}
