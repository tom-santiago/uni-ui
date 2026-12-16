import { BaseSvg, Line } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type DragHandleIconProps = StrokeIconProps;

/**
 * Icon "DragHandleIcon" — drag handle (two bars) — Material 3 style.
 *
 * @example <DragHandleIcon />
 */
export function DragHandleIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Line x1="4" y1="9" x2="20" y2="9" />
      <Line x1="4" y1="15" x2="20" y2="15" />
    </BaseSvg>
  );
}
