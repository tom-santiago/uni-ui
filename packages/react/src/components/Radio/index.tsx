"use client";

import React, { useId } from "react";
import styles from "./Radio.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import type { SizesNamesTypes } from "uni-ui-core";
import type { TextAppearanceProps } from "uni-ui-core";
import type { AccentColorNamesTypes } from "uni-ui-core";
import type { BorderAppearanceProps } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

/**
 * Radio — seguindo o Material 3 (M3) do Google.
 *
 * Mesma estrutura de props e de CSS do componente Button:
 * usa tokens do tema (--md-sys-color-*) e classes CSS Modules,
 * então mudar as props muda as cores e estilos automaticamente.
 *
 * Estados visuais:
 * - unselected: círculo vazio com borda
 * - selected: círculo preenchido com ponto central
 * - disabled: opacidade reduzida em qualquer estado
 *
 * Acessibilidade:
 * - Usa <input type="radio"> nativo (oculto) para suporte a teclado e leitores de tela.
 * - Agrupamento via `name` (prop nativa do input) para seleção única.
 */
export interface RadioAppearanceProps {
  size?: SizesNamesTypes;
  background?: AccentColorNamesTypes;
}

export interface RadioProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "size" | "color" | "onChange" | "value" | "checked"
  > {
  /** Texto exibido ao lado do círculo. */
  label?: string;
  /** Cor de destaque (atalho para `appearance.background`). Padrão: "primary". */
  color?: AccentColorNamesTypes;
  /** Valor do radio (usado em grupos com `name`). */
  value?: string;
  checked?: boolean;
  disabled?: boolean;
  /** Chamado com o novo valor (boolean) ao selecionar. */
  onChange?: (checked: boolean) => void;
  /** Classe CSS adicional aplicada ao contêiner. */
  className?: string;
  /** Espaço entre o círculo e o rótulo (px). Padrão: 12. */
  gap?: number;
  /** Sombra (ShadowProps | string). */
  shadow?: ShadowProps | string;
  /** Configuração de aparência agrupada (tamanho e cor de destaque). */
  appearance?: RadioAppearanceProps;
  /** Aparência do texto (cor, peso e tamanho). */
  text?: TextAppearanceProps;
  /** Aparência da borda (cor, estilo e largura). */
  border?: BorderAppearanceProps;
  /** Dimensões (altura e largura). */
  dimension?: DimensionProps;
}

export const Radio: React.FC<RadioProps> = ({
  label,
  color = "primary",
  value,
  checked = false,
  disabled = false,
  id,
  onChange,
  className = "",
  gap = 12,
  shadow,
  appearance,
  text,
  border,
  dimension,
  ...rest
}) => {
  const autoId = useId();
  const inputId = id ?? `uni-radio-${autoId}`;

  const textResolved: TextAppearanceProps = {
    color: text?.color,
    weight: text?.weight,
    size: text?.size,
  };

  const borderResolved: BorderAppearanceProps = {
    color: border?.color,
    style: border?.style,
    width: border?.width,
  };

  const dimensionResolved: DimensionProps = {
    height: dimension?.height,
    width: dimension?.width,
  };

  // `appearance.background` tem prioridade sobre o atalho `color`.
  const accent = appearance?.background ?? color;

  const classes = [
    styles["uni-radio"],
    appearance?.size ? styles[`uni-radio-size-${appearance.size}`] : "",
    accent !== "primary" ? styles[`uni-radio-${accent}`] : "",
    checked ? styles["uni-radio-selected"] : "",
    disabled ? styles["uni-radio-disabled"] : "",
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
      <span className={styles["uni-radio-circle"]} aria-hidden="true">
        <span className={styles["uni-radio-dot"]} />
      </span>
      <input
        id={inputId}
        type="radio"
        value={value}
        className={styles["uni-radio-native"]}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        {...rest}
      />
      {label && <span className={styles["uni-radio-label"]}>{label}</span>}
    </label>
  );
};
