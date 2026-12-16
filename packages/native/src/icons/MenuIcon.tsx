import { BaseSvg, Line } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type MenuIconProps = StrokeIconProps;

/**
 * Icon "MenuIcon" — hamburger (menu) — Material 3 style.
 *
 * @example <MenuIcon />
 */
export function MenuIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Line x1="3" y1="6" x2="21" y2="6" />
      <Line x1="3" y1="12" x2="21" y2="12" />
      <Line x1="3" y1="18" x2="21" y2="18" />
    </BaseSvg>
  );
}
