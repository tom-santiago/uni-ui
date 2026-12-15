import { BaseSvg, Line, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowUpIconProps = StrokeIconProps;

/**
 * Ícone "ArrowUpIcon" — seta para cima (haste + ponta) — estilo Material 3.
 *
 * @example <ArrowUpIcon />
 */
export function ArrowUpIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Line x1="12" y1="19" x2="12" y2="5" />
      <Polyline points="6 11 12 5 18 11" />
    </BaseSvg>
  );
}
