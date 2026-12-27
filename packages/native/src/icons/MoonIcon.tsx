import { BaseSvg } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";
import { Path } from "./BaseSvg";

export type MoonIconProps = StrokeIconProps;

/**
 * "MoonIcon" — moon — Material 3 style (React Native, react-native-svg).
 */
export function MoonIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </BaseSvg>
  );
}