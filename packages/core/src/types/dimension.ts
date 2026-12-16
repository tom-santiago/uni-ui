/** View dimensions. Accepts a number (px) or a string (e.g. "100%", "50vh"). */
export interface DimensionProps {
  height?: number | string;
  width?: number | string;
  /** Size limits — same names/semantics as RN (`minWidth`, etc.). */
  minWidth?: number | string;
  maxWidth?: number | string;
  minHeight?: number | string;
  maxHeight?: number | string;
}
