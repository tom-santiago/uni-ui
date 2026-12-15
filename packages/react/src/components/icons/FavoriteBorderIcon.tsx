"use client";

import { FavoriteIcon } from "./FavoriteIcon";
import type { VariantIconProps } from "./BaseSvg";

/**
 * Props do antigo FavoriteBorderIcon.
 * @deprecated Use `<FavoriteIcon variant="outline" />`.
 */
export type FavoriteBorderIconProps = VariantIconProps;

/**
 * @deprecated Use `<FavoriteIcon variant="outline" />` — par fundido em um
 * só componente via prop `variant`.
 */
export function FavoriteBorderIcon(props: VariantIconProps) {
  return <FavoriteIcon variant="outline" {...props} />;
}
