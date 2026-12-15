import { BaseSvg, Circle, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type ClockIconProps = StrokeIconProps;

/**
 * Ícone "ClockIcon" — estilo Material 3.
 *
 * @example <ClockIcon />
 */
export function ClockIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7v5l3 2" />
    </BaseSvg>
  );
}
