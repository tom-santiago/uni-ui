import { BaseSvg, Line, Path, Polyline } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type DeleteIconProps = StrokeIconProps;

/**
 * Ícone "DeleteIcon" — lixeira (excluir) — estilo Material 3.
 *
 * @example <DeleteIcon />
 */
export function DeleteIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Polyline points="3 6 5 6 21 6" />
      <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <Line x1="10" y1="11" x2="10" y2="17" />
      <Line x1="14" y1="11" x2="14" y2="17" />
    </BaseSvg>
  );
}
