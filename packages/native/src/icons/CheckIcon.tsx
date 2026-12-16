import { BaseSvg, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type CheckIconProps = StrokeIconProps;

/**
 * Icon "CheckIcon" — checkmark — Material 3 style.
 *
 * @example <CheckIcon />
 */
export function CheckIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Polyline points="20 6 9 17 4 12" />
    </BaseSvg>
  );
}
