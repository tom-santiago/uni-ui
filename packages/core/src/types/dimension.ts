/** Dimensões do View. Aceita número (px) ou string (ex.: "100%", "50vh"). */
export interface DimensionProps {
  height?: number | string;
  width?: number | string;
  /** Limites de tamanho — mesmos nomes/semântica do RN (`minWidth`, etc.). */
  minWidth?: number | string;
  maxWidth?: number | string;
  minHeight?: number | string;
  maxHeight?: number | string;
}
