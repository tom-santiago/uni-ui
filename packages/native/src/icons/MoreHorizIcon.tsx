import { BaseSvg, Circle } from "./BaseSvg";
import type { IconProps } from "./BaseSvg";

export type MoreHorizIconProps = IconProps;

/**
 * Ícone "MoreHorizIcon" — menu de opções horizontal (⋯) — estilo Material 3.
 *
 * @example <MoreHorizIcon />
 */
export function MoreHorizIcon({ ...props }: IconProps) {
  return (
    <BaseSvg variant="solid" {...props}>
      <Circle cx="12" cy="12" r="1" />
      <Circle cx="5" cy="12" r="1" />
      <Circle cx="19" cy="12" r="1" />
    </BaseSvg>
  );
}
