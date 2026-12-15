/**
 * Resolução de cores do tema Material 3 para React Native.
 *
 * Os temas (`MaterialColorScheme`) usam chaves camelCase (`surfaceVariant`);
 * os componentes expõem nomes kebab-case (`"surface-variant"`), mesma API
 * do web. Aqui ficam os helpers de conversão compartilhados.
 */

/** Tokens que possuem par oficial `on-*` no M3 (mesma regra do web). */
const HAS_ON_PAIR = /^(primary|secondary|tertiary|error)(-container|-fixed)?$/;

/** Base do par tonal: a variante tonal usa o token `-container` (id. web). */
const TONAL_BASE = /^(primary|secondary|tertiary|error)$/;

/**
 * Contrastes que não seguem a convenção `on-*` — idêntico ao web
 * (`utils/color.ts`); os demais tokens caem em `on-surface`.
 */
const FG_OVERRIDES: Record<string, string> = {
  "surface-tint": "on-primary",
  "inverse-surface": "inverse-on-surface",
};

/** Converte nome kebab-case para a chave camelCase do esquema de cores. */
function themeColorKey(color: string): string {
  return color.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

/**
 * Resolve nome de cor do tema (ex.: `"primary"`, `"surface-variant"`) para o
 * valor literal do esquema (hex).
 *
 * @returns O valor do token, ou `undefined` se o tema não o possui.
 */
export function resolveThemeColor(
  theme: object,
  color: string,
): string | undefined {
  return (theme as Record<string, string>)[themeColorKey(color)];
}

/** Par de cores de contraste resolvido (valores literais, não referências CSS). */
export interface ThemeColorPair {
  /** Cor de fundo do token (hex). */
  bg: string;
  /** Cor de contraste — texto/ícone (hex). */
  fg: string;
}

/**
 * Resolve um token M3 no par de contraste `{ bg, fg }` — equivalente
 * nativo do `resolveM3ColorPair` do web, mas devolvendo os hex reais do
 * objeto de tema.
 *
 * Convenções (idênticas ao web): quando o par oficial `on-<token>` existe
 * (primary/secondary/tertiary/error e derivados, inclusive `-container` e
 * `-fixed`), o contraste usa `on-<bg>`; senão cai em `on-surface`, com os
 * overrides `surface-tint` e `inverse-surface`.
 *
 * Fallbacks para temas parciais: `bg` tenta o próprio token base e, por
 * fim, `surface`; `fg` tenta `onSurface`.
 *
 * @example
 * ```ts
 * resolveThemeColorPair(themes.light, "error");
 * // { bg: "#b3261e", fg: "#ffffff" }
 * resolveThemeColorPair(themes.light, "primary", true);
 * // { bg: <primary-container>, fg: <on-primary-container> }
 * ```
 */
export function resolveThemeColorPair(
  theme: object,
  color?: string,
  tonal = false,
): ThemeColorPair | null {
  if (!color) return null;

  const bgToken = tonal && TONAL_BASE.test(color) ? `${color}-container` : color;
  const fgToken = HAS_ON_PAIR.test(bgToken)
    ? `on-${bgToken}`
    : (FG_OVERRIDES[bgToken] ?? "on-surface");

  const bg =
    resolveThemeColor(theme, bgToken) ??
    (tonal ? resolveThemeColor(theme, color) : undefined) ??
    resolveThemeColor(theme, "surface");
  const fg = resolveThemeColor(theme, fgToken) ?? resolveThemeColor(theme, "onSurface");

  if (!bg || !fg) return null;
  return { bg, fg };
}