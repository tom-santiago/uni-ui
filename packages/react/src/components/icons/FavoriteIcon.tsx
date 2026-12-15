"use client";

import { BaseSvg } from "./BaseSvg";
import type { VariantIconProps } from "./BaseSvg";

export type FavoriteIconProps = VariantIconProps;

const HEART =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

/**
 * Ícone "FavoriteIcon" — coração (favoritar).
 *
 * Par filled/outline do M3 em um só componente:
 * `variant="solid"` (padrão) = preenchido; `variant="outline"` = contorno.
 *
 * @example <FavoriteIcon variant="outline" />
 */
export function FavoriteIcon({ variant = "solid", ...props }: VariantIconProps) {
  return (
    <BaseSvg variant={variant} {...props}>
      <path d={HEART} />
    </BaseSvg>
  );
}
