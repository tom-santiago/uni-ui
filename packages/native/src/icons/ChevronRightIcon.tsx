import { BaseSvg, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ChevronRightIconProps = StrokeIconProps;

/**
 * Icon "ChevronRightIcon" — Material 3 style.
 *
 * @example <ChevronRightIcon />
 */
export function ChevronRightIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M9 18l6-6-6-6" />
    </BaseSvg>
  );
}
