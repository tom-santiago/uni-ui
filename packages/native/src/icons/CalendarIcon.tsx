import { BaseSvg, Line, Rect } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type CalendarIconProps = StrokeIconProps;

/**
 * Ícone "CalendarIcon" — estilo Material 3.
 *
 * @example <CalendarIcon />
 */
export function CalendarIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Rect x="3" y="4" width="18" height="17" rx="2" />
      <Line x1="3" y1="9" x2="21" y2="9" />
      <Line x1="8" y1="2" x2="8" y2="6" />
      <Line x1="16" y1="2" x2="16" y2="6" />
    </BaseSvg>
  );
}
