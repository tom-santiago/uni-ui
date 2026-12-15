"use client";

import React, { useId, useEffect, useMemo } from "react";
import styles from "./CheckBox.module.css";
import type { ColorNamesTypes } from "uni-ui-core";
import { resolveM3ColorPair } from "../../utils/color";
import type { DimensionProps } from "uni-ui-core";
import { resolveDimensionStyle } from "../../utils/dimension";

/**
 * CheckBox — seguindo o Material 3 (M3) do Google.
 *
 * A cor da prop `color` vira as variáveis CSS `--cb-accent` (fundo/borda
 * da caixa) e `--cb-mark` (check/traço, par de contraste on-*), consumidas
 * pelo CSS Module com fallback para os tokens do tema.
 *
 * Estados visuais:
 * - unchecked: caixa vazia com borda
 * - checked: caixa preenchida com checkmark
 * - indeterminate: caixa preenchida com traço horizontal
 * - disabled: opacidade reduzida em qualquer estado
 *
 * Acessibilidade:
 * - Usa <input type="checkbox"> nativo (oculto) para suporte a teclado e
 *   leitores de tela.
 * - Suporta estado indeterminado via `indeterminate` (propriedade nativa
 *   do input).
 */
export interface CheckBoxProps {
  /** Dimensões customizadas do contêiner. */
  dimension?: DimensionProps;
  /** Desabilita o CheckBox. */
  disabled?: boolean;
  /** Rótulo exibido ao lado da caixa. */
  label?: React.ReactNode;
  /** Cor de destaque da caixa (padrão `"primary"`). */
  color?: ColorNamesTypes;
  /** Estado indeterminado (traço em vez de check). */
  indeterminate?: boolean;
  /** Estado marcado (controlado). */
  checked?: boolean;
  /** Id do input (gerado automaticamente quando omitido). */
  id?: string;
  /** Chamado quando o estado muda. */
  onChange?: (checked: boolean) => void;
  /** Classe CSS adicional aplicada ao contêiner. */
  className?: string;
  /** Espaço entre a caixa e o rótulo (px). Padrão: 12 (mesmo do Radio/Switch). */
  gap?: number;
}

export const CheckBox: React.FC<CheckBoxProps> = React.memo(function CheckBox({
  label,
  color = "primary",
  indeterminate = false,
  checked = false,
  disabled = false,
  id,
  onChange,
  className = "",
  gap = 12,
  dimension,
}) {
  const autoId = useId().replace(/:/g, "");
  const inputId = id ?? `uni-checkbox-${autoId}`;

  // Par de contraste (mesmo utilitário do Button/Accordion/Card): o
  // accent é o token informado; o mark usa o on-* correspondente
  // (fallbacks padrão do resolver quando o token não tem par on-*).
  const styleVars = useMemo<React.CSSProperties>(
    () =>
      ({
        ...resolveDimensionStyle(dimension ?? {}),
        // !== undefined preserva gap={0} (espaço zero é válido).
        ...(gap !== undefined ? { gap: `${gap}px` } : {}),
        ...(() => {
          const pair = resolveM3ColorPair(color);
          return pair
            ? { "--cb-accent": pair.bg, "--cb-mark": pair.fg }
            : {};
        })(),
      }) as React.CSSProperties,
    [color, gap, dimension?.height, dimension?.width],
  );

  const classes = useMemo(
    () =>
      [
        styles.container,
        checked && styles.checked,
        indeterminate && styles.indeterminate,
        disabled && styles.disabled,
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [checked, indeterminate, disabled, className],
  );

  // Mantém a propriedade nativa `indeterminate` sincronizada com a prop.
  const inputRef = React.useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label className={classes} htmlFor={inputId} style={styleVars}>
      <span className={styles.box} aria-hidden="true">
        <span className={styles.mark} />
      </span>
      <input
        ref={inputRef}
        id={inputId}
        type="checkbox"
        className={styles.native}
        checked={checked}
        disabled={disabled}
        aria-checked={indeterminate ? "mixed" : checked}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      {label && <span className={styles.label}>{label}</span>}
    </label>
  );
});
