import { BaseSvg, Circle, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ProfileIconProps = StrokeIconProps;

/**
 * Icon "ProfileIcon" — profile/user — Material 3 style.
 *
 * @example <ProfileIcon />
 */
export function ProfileIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <Circle cx="12" cy="7" r="4" />
    </BaseSvg>
  );
}
