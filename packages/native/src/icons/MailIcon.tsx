import { BaseSvg, Polyline, Rect } from "./BaseSvg";
import type { StrokeIconProps } from "./BaseSvg";

export type MailIconProps = StrokeIconProps;

/**
 * Ícone "MailIcon" — envelope (e-mail) — estilo Material 3.
 *
 * @example <MailIcon />
 */
export function MailIcon({ ...props }: StrokeIconProps) {
  return (
    <BaseSvg {...props}>
      <Rect x="2" y="4" width="20" height="16" rx="2" />
      <Polyline points="22 6 12 13 2 6" />
    </BaseSvg>
  );
}
