import { BaseSvg, Path } from "./BaseSvg";
import type { IconProps } from "./BaseSvg";

export type ArrowDropDownIconProps = IconProps;

/**
 * Icon "ArrowDropDownIcon" — Material 3 style.
 *
 * @example <ArrowDropDownIcon />
 */
export function ArrowDropDownIcon({ ...props }: IconProps) {
  return (
    <BaseSvg variant="solid" {...props}>
      <Path d="M7 10l5 5 5-5z" />
    </BaseSvg>
  );
}
