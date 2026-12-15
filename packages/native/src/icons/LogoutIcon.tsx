import { BaseSvg, Line, Path, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type LogoutIconProps = StrokeIconProps;

/**
 * Ícone "LogoutIcon" — sair — estilo Material 3.
 *
 * @example <LogoutIcon />
 */
export function LogoutIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <Polyline points="16 17 21 12 16 7" />
      <Line x1="21" y1="12" x2="9" y2="12" />
    </BaseSvg>
  );
}
