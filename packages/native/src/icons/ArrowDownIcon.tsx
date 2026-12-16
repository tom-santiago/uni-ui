import { BaseSvg, Line, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ArrowDownIconProps = StrokeIconProps;

/**
 * Icon "ArrowDownIcon" — down arrow (shaft + head) — Material 3 style.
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
