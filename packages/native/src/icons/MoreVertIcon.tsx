import { BaseSvg, Circle } from "./BaseSvg";
import type { IconProps } from "./BaseSvg";

export type MoreVertIconProps = IconProps;

/**
 * Icon "MoreVertIcon" — vertical options menu (⋮) — Material 3 style.
 *
 * @example <MoreVertIcon />
 */
export function MoreVertIcon({ ...props }: IconProps) {
  return (
    <BaseSvg variant="solid" {...props}>
      <Circle cx="12" cy="12" r="1" />
      <Circle cx="12" cy="5" r="1" />
      <Circle cx="12" cy="19" r="1" />
    </BaseSvg>
  );
}
