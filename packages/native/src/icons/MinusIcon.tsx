import { BaseSvg, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type MinusIconProps = StrokeIconProps;

/**
 * Icon "MinusIcon" — Material 3 style.
 *
 * @example <MinusIcon />
 */
export function MinusIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M5 12h14" />
    </BaseSvg>
  );
}
