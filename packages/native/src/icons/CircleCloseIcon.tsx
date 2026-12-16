import { BaseSvg, Circle, Line } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type CircleCloseIconProps = StrokeIconProps;

/**
 * Icon "CircleCloseIcon" — cancel/close — Material 3 style.
 *
 * @example <CircleCloseIcon />
 */
export function CircleCloseIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Circle cx="12" cy="12" r="9" />
      <Line x1="15" y1="9" x2="9" y2="15" />
      <Line x1="9" y1="9" x2="15" y2="15" />
    </BaseSvg>
  );
}
