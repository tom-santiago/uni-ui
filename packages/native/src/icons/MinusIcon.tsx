import { BaseSvg, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type MinusIconProps = StrokeIconProps;

/**
 * Ícone "MinusIcon" — estilo Material 3.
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
