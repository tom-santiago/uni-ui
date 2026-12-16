import { BaseSvg, Circle, Line } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type SearchIconProps = StrokeIconProps;

/**
 * Icon "SearchIcon" — search — Material 3 style.
 *
 * @example <SearchIcon />
 */
export function SearchIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Circle cx="10.5" cy="10.5" r="7" />
      <Line x1="21" y1="21" x2="15.5" y2="15.5" />
    </BaseSvg>
  );
}
