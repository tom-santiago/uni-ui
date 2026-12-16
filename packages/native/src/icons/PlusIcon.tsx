import { BaseSvg, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type PlusIconProps = StrokeIconProps;

/**
 * Icon "PlusIcon" — Material 3 style.
 *
 * @example <PlusIcon />
 */
export function PlusIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M12 5v14M5 12h14" />
    </BaseSvg>
  );
}
