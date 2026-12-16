import { BaseSvg, Line, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowBackIconProps = StrokeIconProps;

/**
 * Icon "ArrowBackIcon" — left arrow — Material 3 style.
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
