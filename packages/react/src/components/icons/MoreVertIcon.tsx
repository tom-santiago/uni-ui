"use client";

import { BaseSvg } from "./BaseSvg";
import type { IconProps } from "./BaseSvg";

export type MoreVertIconProps = IconProps;

/**
 * Ícone "MoreVertIcon" — menu de opções vertical (⋮) — estilo Material 3.
 *
 * @example <MoreVertIcon />
 */
export function MoreVertIcon({ ...props }: IconProps) {
  return (
    <BaseSvg variant="solid" {...props}>
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="19" r="1" />
    </BaseSvg>
  );
}
