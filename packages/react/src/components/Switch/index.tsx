"use client";

import React, { useId } from "react";
import styles from "./Switch.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { AccentColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

/**
 * Switch — seguindo o Material 3 (M3) do Google.
 *
 * Estados visuais:
 * - off: track com borda, handle pequeno à esquerda
 * - on: track preenchida, handle maior à direita
 * - disabled: opacidade reduzida em qualquer estado
 *
 * Acessibilidade:
 * - Usa <input type="checkbox"> nativo (oculto) para suporte a teclado e leitores de tela.
 * - role="switch" via aria-checked no input.
 *
 * Estilização (mesma estrutura do Button):
 * - Props: appearance, text, border, shadow, dimension.
 * - Usa tokens diretos do tema (--md-sys-color-*) e classes CSS Modules.
 */
export interface SwitchAppearanceProps {
  /** Escala do track e do handle. Padrão: "medium". */
  size?: SizesNamesTypes;
  /** Cor de destaque (padrão: "primary"). */
  background?: AccentColorNamesTypes;
}

export interface SwitchProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "color" | "onChange" | "value"
> {
  /** Texto exibido ao lado do switch. */
  label?: string;
  /** Estado ligado/desligado. */
  checked?: boolean;
  /** Chamado com o novo valor (boolean) ao alternar. */
  onChange?: (checked: boolean) => void;
  /** Classe CSS extra aplicada ao wrapper. */
  className?: string;
  /** Aparência do track (tamanho e cor de destaque). */
  appearance?: SwitchAppearanceProps;
  /** Estilo do texto (label). */
  text?: TextAppearanceProps;
  /** Estilo da borda do track. */
  border?: BorderAppearanceProps;
  /** Sombra do track. */
  shadow?: ShadowProps | string;
  /** Dimensões customizadas do track. */
  dimension?: DimensionProps;
  /** Espaço entre o switch e o label (px). Padrão: 12. */
  gap?: number;
}

export const Switch: React.FC<SwitchProps> = ({
  label,
  checked = false,
  onChange,
  className = "",
  disabled = false,
  id,
  gap = 12,
  appearance,
  text,
  border,
  shadow,
  dimension,
  ...rest
}) => {
  const autoId = useId();
  const inputId = id ?? `uni-switch-${autoId}`;

  const textResolved: TextAppearanceProps = {
    color: text?.color,
    weight: text?.weight,
    size: text?.size,
  };

  const borderResolved: BorderAppearanceProps = {
    color: border?.color,
    style: border?.style ?? "solid",
    width: border?.width ?? 2,
  };

  const dimensionResolved: DimensionProps = {
    height: dimension?.height,
    width: dimension?.width,
  };

  const classes = [
    styles["uni-switch"],
    appearance?.size && appearance.size !== "medium"
      ? styles[`uni-switch-size-${appearance.size}`]
      : "",
    appearance?.background && appearance.background !== "primary"
      ? styles[`uni-switch-${appearance.background}`]
      : "",
    checked ? styles["uni-switch-checked"] : "",
    disabled ? styles["uni-switch-disabled"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const shadowValue = resolveShadow(shadow);

  const styleVars: React.CSSProperties = {
    "--shadow": shadowValue,
    ...(gap ? { gap: `${gap}px` } : {}),
    ...(textResolved.size != null
      ? { fontSize: `${textResolved.size}px` }
      : {}),
    ...(textResolved.weight != null ? { fontWeight: textResolved.weight } : {}),
    ...(borderResolved.width != null
      ? { borderWidth: `${borderResolved.width}px` }
      : {}),
    ...(borderResolved.style != null
      ? { borderStyle: borderResolved.style }
      : {}),
    ...resolveDimensionStyle(dimensionResolved),
  } as React.CSSProperties;

  return (
    <label className={classes} htmlFor={inputId} style={styleVars}>
      <span className={styles["uni-switch-track"]} aria-hidden="true">
        <span className={styles["uni-switch-handle"]} />
      </span>
      <input
        id={inputId}
        type="checkbox"
        role="switch"
        className={styles["uni-switch-native"]}
        checked={checked}
        disabled={disabled}
        aria-checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        {...rest}
      />
      {label && (
        <span className={styles["uni-switch-label"]}>{label}</span>
      )}
    </label>
  );
};
