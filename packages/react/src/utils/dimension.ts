import type { CSSProperties } from "react";
import type { DimensionProps } from "uni-ui-core";

/**
 * Resolve `DimensionProps` em um objeto de estilo React com `height` e `width`.
 * Propriedades `undefined`/`null` são omitidas.
 *
 * @example
 * ```tsx
 * const styleVars: React.CSSProperties = {
 *   ...resolveDimensionStyle(dimensionResolved),
 * };
 * ```
 */
export function resolveDimensionStyle(
  dimension: DimensionProps,
): CSSProperties {
  const style: CSSProperties = {};
  if (dimension.height != null) style.height = dimension.height;
  if (dimension.width != null) {
    // largura numerica (px) e limitada ao espaco disponivel (fluida em telas estreitas);
    // strings ("100%", "50vh"...) passam sem alteracao
    style.width =
      typeof dimension.width === "number"
        ? `min(${dimension.width}px, 100%)`
        : dimension.width;
  }
  // Limites passam direto (números viram px no React/RN; strings seguem cruas).
  // Atenção (portabilidade RN): `width` numérico acima diverge do RN — no web
  // é fluida (min(Npx, 100%)) e no RN seria fixa; min/max são fiéis nos dois.
  if (dimension.minWidth != null) style.minWidth = dimension.minWidth;
  if (dimension.maxWidth != null) style.maxWidth = dimension.maxWidth;
  if (dimension.minHeight != null) style.minHeight = dimension.minHeight;
  if (dimension.maxHeight != null) style.maxHeight = dimension.maxHeight;
  return style;
}
