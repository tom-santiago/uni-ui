export type BorderColorNamesTypes =
  | "primary"
  | "secondary"
  | "notFocus"
  | "error";

export type BorderStylesNamesTypes =
  | "none"
  | "hidden"
  | "dotted"
  | "dashed"
  | "solid"
  | "double"
  | "groove"
  | "ridge"
  | "inset"
  | "outset";

export interface BorderAppearanceProps {
  color?: BorderColorNamesTypes;
  style?: BorderStylesNamesTypes;
  width?: number;
}
