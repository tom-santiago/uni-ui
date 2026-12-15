import { BaseSvg, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type CheckIconProps = StrokeIconProps;

/**
 * Ícone "CheckIcon" — checkmark — estilo Material 3.
 *
 * @example <CheckIcon />
 */
export function CheckIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Polyline points="20 6 9 17 4 12" />
    </BaseSvg>
  );
}
