import { BaseSvg, Line, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowDownIconProps = StrokeIconProps;

/**
 * Ícone "ArrowDownIcon" — seta para baixo (haste + ponta) — estilo Material 3.
 *
 * @example <ArrowDownIcon />
 */
export function ArrowDownIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Line x1="12" y1="5" x2="12" y2="19" />
      <Polyline points="6 13 12 19 18 13" />
    </BaseSvg>
  );
}
