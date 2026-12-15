import { BaseSvg, Path, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type HomeIconProps = StrokeIconProps;

/**
 * Ícone "HomeIcon" — início — estilo Material 3.
 *
 * @example <HomeIcon />
 */
export function HomeIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <Polyline points="9 22 9 12 15 12 15 22" />
    </BaseSvg>
  );
}
