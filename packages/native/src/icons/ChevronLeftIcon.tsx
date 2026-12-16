import { BaseSvg, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ChevronLeftIconProps = StrokeIconProps;

/**
 * Icon "ChevronLeftIcon" — Material 3 style.
 *
 * @example <ChevronLeftIcon />
 */
export function ChevronLeftIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M15 18l-6-6 6-6" />
    </BaseSvg>
  );
}
