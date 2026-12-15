"use client";

import React, { useId, useEffect, useMemo, useCallback, useRef } from "react";
import styles from "./ButtonGroup.module.css";
import type { ColorNamesTypes } from "uni-ui-core";
import type { DimensionProps } from "uni-ui-core";
import { CheckIcon } from "../icons";
import { getTypographyClass, getShapeClass } from "../../utils/sizeClasses";
import { resolveDimensionStyle } from "../../utils/dimension";
import { resolveM3ColorPair } from "../../utils/color";
import type { PaddingSizeNamesTypes } from "uni-ui-core";

export type ButtonGroupVariantNamesTypes = "segmented" | "outlined";

export interface ButtonGroupOption {
  /** Identificador único da opção. */
  value: string;
  /** Rótulo exibido no segmento. */
  label: React.ReactNode;
  /** Desabilita apenas esta opção. */
  disabled?: boolean;
}

export interface ButtonGroupProps {
  /** Variante visual. Padrão: `"segmented"`. */
  variant?: ButtonGroupVariantNamesTypes;
  /** Dimensões customizadas do container. */
  dimension?: DimensionProps;
  /** Desabilita o grupo inteiro. */
  disabled?: boolean;
  /** Cor de destaque do segmento selecionado (padrão `"primary"`). */
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  /** Opção selecionada (controlado). */
  value?: string;
  /** Lista de opções (mínimo 2). */
  options: ButtonGroupOption[];
  /** Chamado quando a seleção muda. */
  onChange?: (value: string) => void;
  /** Quantidade de segmentos exibidos (padrão: todos). */
  visibleCount?: number;
  /** Exibe o checkmark no segmento selecionado (padrão `false`). */
  showIcon?: boolean;
  /** Rótulo acessível do grupo. */
  label?: string;
  className?: string;
}

interface ButtonGroupItemProps {
  option: ButtonGroupOption;
  /** Posição no grupo (para registro de ref e roving tabindex). */
  index: number;
  selected: boolean;
  disabled: boolean;
  showIcon: boolean;
  /** Roving tabindex: só o item ativo fica no fluxo de tab. */
  tabIndex: number;
  onSelect: (value: string) => void;
  /** Callback estável de registro do botão no DOM. */
  registerRef: (index: number, element: HTMLButtonElement | null) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
}

/** Segmento individual. Memoizado: só re-renderiza se o próprio estado mudar. */
const ButtonGroupItem: React.FC<ButtonGroupItemProps> = React.memo(
  ({
    option,
    index,
    selected,
    disabled,
    showIcon,
    tabIndex,
    onSelect,
    registerRef,
    onKeyDown,
  }) => {
    // Ref callback estável por instância: evita que o React des-registre
    // e re-registre o ref do botão a cada render do item.
    const setRef = useCallback(
      (element: HTMLButtonElement | null) => registerRef(index, element),
      [registerRef, index],
    );

    return (
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        aria-disabled={disabled}
        disabled={disabled}
        tabIndex={tabIndex}
        ref={setRef}
        onClick={() => onSelect(option.value)}
        onKeyDown={onKeyDown}
        className={[
          styles.item,
          selected && styles.selected,
          disabled && styles.disabled,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {showIcon && selected && (
          <CheckIcon size={18} strokeWidth={2.5} className={styles.check} />
        )}
        <span className={styles.label}>{option.label}</span>
      </button>
    );
  },
);
ButtonGroupItem.displayName = "ButtonGroupItem";

export const ButtonGroup: React.FC<ButtonGroupProps> = React.memo(
  function ButtonGroup({
    options,
    value,
    onChange,
    variant = "segmented",
    visibleCount,
    disabled = false,
    showIcon = false,
    color = "primary",
    label,
    className = "",
    padding = "extra_small",
    dimension,
  }) {
    const autoId = useId().replace(/:/g, "");
    const groupId = `uni-button-group-${autoId}`;

    // Refs dos botões para roving tabindex e navegação por teclado
    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const registerRef = useCallback((index: number, element: HTMLButtonElement | null) => {
      itemRefs.current[index] = element;
    }, []);

    // O grupo exige no mínimo 2 botões; aviso apenas em desenvolvimento.
    useEffect(() => {
      if (import.meta.env.DEV && options.length < 2) {
        console.warn("[ButtonGroup] O grupo de botões exige no mínimo 2 opções.");
      }
    }, [options]);

    // Grupo controlado sem callback não tem como mudar a seleção.
    useEffect(() => {
      if (import.meta.env.DEV && value !== undefined && !onChange) {
        console.warn(
          "[ButtonGroup] `value` foi informado sem `onChange`; o grupo está controlado e não mudará de seleção.",
        );
      }
    }, [value, onChange]);

    // A quantidade exibida é declarada pelo usuário (`visibleCount`).
    const visibleOptions = useMemo(() => {
      if (typeof visibleCount === "number" && visibleCount > 0) {
        return options.slice(0, visibleCount);
      }
      return options;
    }, [options, visibleCount]);

    const isOptionDisabled = useCallback(
      (option: ButtonGroupOption | undefined) =>
        !option || disabled || Boolean(option.disabled),
      [disabled],
    );

    const selectOption = useCallback(
      (optionValue: string) => {
        const option = visibleOptions.find((o) => o.value === optionValue);
        if (isOptionDisabled(option)) return;
        onChange?.(optionValue);
      },
      [visibleOptions, isOptionDisabled, onChange],
    );

    const focusItem = useCallback((index: number) => {
      itemRefs.current[index]?.focus();
    }, []);

    // WAI-ARIA radiogroup: setas movem o foco E a seleção (em ciclo,
    // pulando desabilitados); Home/End vão ao primeiro/último habilitado.
    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLButtonElement>) => {
        const key = event.key;
        const isNavKey =
          key === "ArrowRight" ||
          key === "ArrowLeft" ||
          key === "ArrowUp" ||
          key === "ArrowDown" ||
          key === "Home" ||
          key === "End";
        if (!isNavKey) return;

        const total = visibleOptions.length;
        let current = itemRefs.current.findIndex(
          (el) => el === event.currentTarget,
        );
        if (current < 0) return;

        let next: number;
        if (key === "Home" || key === "End") {
          const forward = key === "End" ? 1 : -1;
          next = forward > 0 ? total - 1 : 0;
          // varre a extremidade correta até achar um habilitado
          if (isOptionDisabled(visibleOptions[next])) {
            let found = -1;
            for (let step = 0; step < total; step++) {
              const idx = forward > 0 ? next - step : next + step;
              if (idx < 0 || idx >= total) break;
              if (!isOptionDisabled(visibleOptions[idx])) {
                found = idx;
                break;
              }
            }
            if (found < 0) return;
            next = found;
          }
        } else {
          const forward = key === "ArrowRight" || key === "ArrowDown";
          const delta = forward ? 1 : -1;
          next = -1;
          for (let step = 1; step <= total; step++) {
            const idx = (current + delta * step + total * step) % total;
            if (!isOptionDisabled(visibleOptions[idx])) {
              next = idx;
              break;
            }
          }
          if (next < 0) return;
        }

        if (next === current) return;
        event.preventDefault();
        focusItem(next);
        selectOption(visibleOptions[next].value);
      },
      [visibleOptions, isOptionDisabled, selectOption, focusItem],
    );

    // Variante → classe de tema (--selected-bg/color vêm do inline style)
    const variantClass =
      variant === "outlined"
        ? styles.variant_outlined
        : styles.variant_segmented;

    const styleVars = useMemo(
      () =>
        ({
          ...resolveDimensionStyle(dimension ?? {}),
          // Cor de destaque (padrão Button): o par resolveM3ColorPair vira
          // as variáveis --selected-bg/--selected-color consumidas pelo CSS.
          // "segmented" usa o par tonal (ex.: primary-container) — decisão
          // alinhada ao M3 Expressive; as demais usam o par direto.
          ...(() => {
            const pair = resolveM3ColorPair(color, variant === "segmented");
            return pair
              ? { "--selected-bg": pair.bg, "--selected-color": pair.fg }
              : {};
          })(),
        }) as React.CSSProperties,
      [color, variant, dimension?.height, dimension?.width],
    );

    const classes = useMemo(
      () =>
        [
          styles.container,
          disabled && styles.disabled,
          variantClass,
          className,
          getTypographyClass(padding),
          getShapeClass(padding),
        ]
          .filter(Boolean)
          .join(" "),
      [variantClass, disabled, className, padding],
    );

    // Roving tabindex: o selecionado recebe tabIndex 0; sem seleção, o
    // primeiro habilitado. Os demais ficam fora do fluxo de tab.
    const selectedVisibleIndex = visibleOptions.findIndex((o) => o.value === value);
    const firstEnabledIndex = visibleOptions.findIndex(
      (o) => !isOptionDisabled(o),
    );
    const tabIndexAnchor =
      selectedVisibleIndex >= 0
        ? selectedVisibleIndex
        : firstEnabledIndex >= 0
          ? firstEnabledIndex
          : 0;

    return (
      <div
        id={groupId}
        role="radiogroup"
        aria-label={label}
        className={classes}
        style={styleVars}
      >
        {visibleOptions.map((option, index) => (
          <ButtonGroupItem
            key={option.value}
            option={option}
            index={index}
            selected={option.value === value}
            disabled={isOptionDisabled(option)}
            showIcon={showIcon}
            tabIndex={index === tabIndexAnchor ? 0 : -1}
            onSelect={selectOption}
            registerRef={registerRef}
            onKeyDown={handleKeyDown}
          />
        ))}
      </div>
    );
  },
);
