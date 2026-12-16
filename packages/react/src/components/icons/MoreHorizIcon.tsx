"use client";

import { BaseSvg } from "./BaseSvg";
import type { IconProps } from "./BaseSvg";

export type MoreHorizIconProps = IconProps;

/**
 * "MoreHorizIcon" — horizontal overflow menu — Material 3 style.
 *
 * @example <MoreHorizIcon />
 */
export function MoreHorizIcon({ ...props }: IconProps) {
  return (
    <BaseSvg variant="solid" {...props}>
      <circle cx="12" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </BaseSvg>
  );
}
