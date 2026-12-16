import { BaseSvg, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ChevronUpIconProps = StrokeIconProps;

/**
 * Icon "ChevronUpIcon" — upward chevron — Material 3 style.
 *
 * @example <ChevronUpIcon />
 */
export function ChevronUpIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M18 15l-6-6-6 6" />
    </BaseSvg>
  );
}
