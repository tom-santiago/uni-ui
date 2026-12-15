"use client";

import { ErrorIcon } from "./ErrorIcon";
import type { VariantIconProps } from "./BaseSvg";

/**
 * Props do antigo ErrorOutlineIcon.
 * @deprecated Use `<ErrorIcon variant="outline" />`.
 */
export type ErrorOutlineIconProps = VariantIconProps;

/**
 * @deprecated Use `<ErrorIcon variant="outline" />` — par fundido em um
 * só componente via prop `variant`.
 */
export function ErrorOutlineIcon(props: VariantIconProps) {
  return <ErrorIcon variant="outline" {...props} />;
}
