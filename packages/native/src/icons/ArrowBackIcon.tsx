import { BaseSvg, Line, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowBackIconProps = StrokeIconProps;

/**
 * Ícone "ArrowBackIcon" — seta para a esquerda — estilo Material 3.
 *
 * @example <ArrowBackIcon />
 */
export function ArrowBackIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Line x1="19" y1="12" x2="5" y2="12" />
      <Polyline points="12 19 5 12 12 5" />
    </BaseSvg>
  );
}
