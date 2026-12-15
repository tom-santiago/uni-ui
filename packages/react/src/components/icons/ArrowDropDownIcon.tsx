"use client";

import { BaseSvg } from "./BaseSvg";
import type { IconProps } from "./BaseSvg";

export type ArrowDropDownIconProps = IconProps;

/**
 * Ícone "ArrowDropDownIcon" — estilo Material 3.
 *
 * @example <ArrowDropDownIcon />
 */
export function ArrowDropDownIcon({ ...props }: IconProps) {
  return (
    <BaseSvg variant="solid" {...props}>
      <path d="M7 10l5 5 5-5z" />
    </BaseSvg>
  );
}
