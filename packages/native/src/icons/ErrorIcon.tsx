import { BaseSvg, Circle, Line, Path } from "./BaseSvg";
import type { VariantIconProps } from "./BaseSvg";

export type ErrorIconProps = VariantIconProps;

/**
 * Ícone "ErrorIcon" — círculo com exclamação.
 *
 * Par filled/outline do M3 em um só componente:
 * `variant="solid"` (padrão) = glifo preenchido; `variant="outline"` =
 * círculo + exclamação a traço (o M3 desenha o outline com shapes próprios,
 * não com stroke do glifo sólido).
 *
 * @example <ErrorIcon variant="outline" />
 */
export function ErrorIcon({ variant = "solid", ...props }: VariantIconProps) {
  if (variant === "outline") {
    return (
      <BaseSvg {...props}>
        <Circle cx="12" cy="12" r="10" />
        <Line x1="12" y1="7" x2="12" y2="13" />
        <Line x1="12" y1="17" x2="12.01" y2="17" />
      </BaseSvg>
    );
  }
  return (
    <BaseSvg variant="solid" {...props}>
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
    </BaseSvg>
  );
}
