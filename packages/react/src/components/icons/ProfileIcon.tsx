"use client";

import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ProfileIconProps = StrokeIconProps;

/**
 * Ícone "ProfileIcon" — perfil/usuário — estilo Material 3.
 *
 * @example <ProfileIcon />
 */
export function ProfileIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </BaseSvg>
  );
}
