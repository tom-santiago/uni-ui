import { BaseSvg, Path, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type CheckCircleIconProps = StrokeIconProps;

/**
 * Ícone "CheckCircleIcon" — círculo com check (sucesso) — estilo Material 3.
 *
 * @example <CheckCircleIcon />
 */
export function CheckCircleIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <Polyline points="22 4 12 14.01 9 11.01" />
    </BaseSvg>
  );
}
