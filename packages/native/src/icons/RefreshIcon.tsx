import { BaseSvg, Path } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type RefreshIconProps = StrokeIconProps;

/**
 * Ícone "RefreshIcon" — atualizar/recarregar — estilo Material 3.
 *
 * @example <RefreshIcon />
 */
export function RefreshIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Path d="M23 4v6h-6" />
      <Path d="M1 20v-6h6" />
      <Path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10" />
      <Path d="M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </BaseSvg>
  );
}
