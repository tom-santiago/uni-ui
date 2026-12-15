import { BaseSvg, Line, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowForwardIconProps = StrokeIconProps;

/**
 * Ícone "ArrowForwardIcon" — seta para a direita — estilo Material 3.
 *
 * @example <ArrowForwardIcon />
 */
export function ArrowForwardIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Line x1="5" y1="12" x2="19" y2="12" />
      <Polyline points="12 5 19 12 12 19" />
    </BaseSvg>
  );
}
