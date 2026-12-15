export type TextColorNamesTypes =
  | "primary"
  | "secondary"
  | "tertiary"
  | "disabled";

export type TextWeightNamesTypes =
  | 100
  | 200
  | 300
  | 400
  | 500
  | 600
  | 700
  | 800
  | 900;

export interface TextAppearanceProps {
  color?: TextColorNamesTypes;
  weight?: TextWeightNamesTypes;
  size?: number;
}
