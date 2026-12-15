"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type SearchIconProps = StrokeIconProps;

/**
 * Ícone "SearchIcon" — busca — estilo Material 3.
 *
 * @example <SearchIcon />
 */
export function SearchIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <circle cx="10.5" cy="10.5" r="7" />
      <line x1="21" y1="21" x2="15.5" y2="15.5" />
    </BaseSvg>
  );
}
