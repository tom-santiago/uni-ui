import type { ColorNamesTypes } from "uni-ui-core";

/** Par de cores de contraste resolvido para um token M3 (referências CSS). */
export interface M3ColorPair {
  /** Cor de fundo — referência `var(--md-sys-color-*)`. */
  bg: string;
  /** Cor de contraste (texto/ícone) — referência `var(--md-sys-color-*)`. */
  fg: string;
}

/**
 * Tokens que possuem par oficial `on-*` no M3: as quatro famílias de
 * destaque (com os sufixos `-container` e `-fixed`) e `background`.
 */
export const HAS_ON_PAIR = /^(primary|secondary|tertiary|error)(-container|-fixed)?$/;

/** Base do par tonal: a variante tonal usa o token `-container`. */
const TONAL_BASE = /^(primary|secondary|tertiary|error)$/;

/**
 * Contrastes que não seguem a convenção `on-*`. Os demais tokens
 * neutros (surface, outline, inversos...) usam `on-surface` como
 * contraste padrão — funciona em ambos os temas.
 */
const FG_OVERRIDES: Partial<Record<ColorNamesTypes, string>> = {
  "surface-tint": "on-primary",
  "inverse-surface": "inverse-on-surface",
};

/**
 * Resolve um token M3 (`ColorNamesTypes`) no par de contraste oficial:
 * `{ bg, fg }` com referências `var(--md-sys-color-*)` prontas para CSS.
 *
 * Funciona para qualquer token da baseline M3: a convenção `on-<token>`
 * é usada quando existe (primary/secondary/tertiary/error e derivados,
 * background); caso contrário o contraste cai em `on-surface`.
 *
 * @param color Token do tema (ex.: `"primary"`, `"surface-variant"`).
 * @param tonal Quando `true`, usa o token `-container` como fundo
 * (ex.: `primary` → `primary-container`), como na variante tonal.
 * @returns O par de variáveis CSS, ou `null` se `color` não for informado.
 *
 * @example
 * ```ts
 * resolveM3ColorPair("error");            // { bg: "var(--md-sys-color-error)", fg: "var(--md-sys-color-on-error)" }
 * resolveM3ColorPair("primary", true);    // { bg: "var(--md-sys-color-primary-container)", fg: "var(--md-sys-color-on-primary-container)" }
 * resolveM3ColorPair("surface-variant");  // { bg: "var(--md-sys-color-surface-variant)", fg: "var(--md-sys-color-on-surface)" }
 * ```
 */
export function resolveM3ColorPair(
  color?: ColorNamesTypes,
  tonal = false,
): M3ColorPair | null {
  if (!color) return null;

  // Fundo: base tonal vira o token -container correspondente
  const bg: string =
    tonal && TONAL_BASE.test(color) ? `${color}-container` : color;

  const fg = HAS_ON_PAIR.test(bg) ? `on-${bg}` : (FG_OVERRIDES[bg as ColorNamesTypes] ?? "on-surface");

  return {
    bg: `var(--md-sys-color-${bg})`,
    fg: `var(--md-sys-color-${fg})`,
  };
}