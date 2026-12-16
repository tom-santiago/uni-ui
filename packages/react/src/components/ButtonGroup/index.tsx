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
  /** Unique option identifier. */
  value: string;
  /** Label displayed on the segment. */
  label: React.ReactNode;
  /** Disables only this option. */
  disabled?: boolean;
}

export interface ButtonGroupProps {
  /** Visual variant. Default: `"segmented"`. */
  variant?: ButtonGroupVariantNamesTypes;
  /** Custom container dimensions. */
  dimension?: DimensionProps;
  /** Disables the whole group. */
  disabled?: boolean;
  /** Accent color of the selected segment (default `"primary"`). */
  color?: ColorNamesTypes;
  padding?: PaddingSizeNamesTypes;
  /** Selected option (controlled). */
  value?: string;
  /** List of options (minimum 2). */
  options: ButtonGroupOption[];
  /** Called when the selection changes. */
  onChange?: (value: string) => void;
  /** Number of segments displayed (default: all). */
  visibleCount?: number;
  /** Shows a checkmark on the selected segment (default `false`). */
  showIcon?: boolean;
  /** Accessible label for the group. */
  label?: string;
  className?: string;
}

interface ButtonGroupItemProps {
  option: ButtonGroupOption;
  /** Position in the group (for ref registration and roving tabindex). */
  index: number;
  selected: boolean;
  disabled: boolean;
  showIcon: boolean;
  /** Roving tabindex: only the active item stays in the tab flow. */
  tabIndex: number;
  onSelect: (value: string) => void;
  /** Stable callback for registering the button in the DOM. */
  registerRef: (index: number, element: HTMLButtonElement | null) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
}

/** Individual segment. Memoized: only re-renders if its own state changes. */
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
    // Stable per-instance ref callback: prevents React from unregistering
    // and re-registering the button ref on every item render.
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

    // Button refs for roving tabindex and keyboard navigation
    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const registerRef = useCallback((index: number, element: HTMLButtonElement | null) => {
      itemRefs.current[index] = element;
    }, []);

    // The group requires at least 2 buttons; warning only in development.
    useEffect(() => {
      if (import.meta.env.DEV && options.length < 2) {
        console.warn("[ButtonGroup] The button group requires at least 2 options.");
      }
    }, [options]);

    // A controlled group without a callback cannot change its selection.
    useEffect(() => {
      if (import.meta.env.DEV && value !== undefined && !onChange) {
        console.warn(
          "[ButtonGroup] `value` was provided without `onChange`; the group is controlled and its selection will not change.",
        );
      }
    }, [value, onChange]);

    // The displayed count is declared by the user (`visibleCount`).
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

    // WAI-ARIA radiogroup: arrows move focus AND selection (cyclically,
    // skipping disabled items); Home/End go to the first/last enabled one.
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
          // scans the correct end until an enabled one is found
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

    // Variant -> theme class (--selected-bg/color come from inline style)
    const variantClass =
      variant === "outlined"
        ? styles.variant_outlined
        : styles.variant_segmented;

    const styleVars = useMemo(
      () =>
        ({
          ...resolveDimensionStyle(dimension ?? {}),
          // Accent color (Button default): the resolveM3ColorPair pair becomes
          // the --selected-bg/--selected-color variables consumed by the CSS.
          // "segmented" uses the tonal pair (e.g. primary-container) — a decision
          // aligned with M3 Expressive; the others use the direct pair.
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

    // Roving tabindex: the selected item gets tabIndex 0; with no selection,
    // the first enabled one. The others stay out of the tab flow.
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
