export type ShadowValuesTypes =
  | -28
  | -26
  | -24
  | -22
  | -20
  | -18
  | -16
  | -14
  | -12
  | -10
  | -8
  | -6
  | -4
  | -2
  | 0
  | 2
  | 4
  | 6
  | 8
  | 10
  | 12
  | 14
  | 16
  | 18
  | 20
  | 22
  | 24
  | 26
  | 28;

export interface ShadowPosition {
  horizontal?: ShadowValuesTypes;
  vertical?: ShadowValuesTypes;
}

export type ShadowNamesTypes = "sm" | "md" | "lg" | "none";

export interface ShadowProps {
  theme?: ShadowNamesTypes;
  position?: ShadowPosition;
  blur?: 4 | 8 | 12 | 16 | 20 | 24;
  opacity?: 0.04 | 0.08 | 0.16 | 0.24 | 0.32 | 0.4;
  spread?: -6 | -3 | -1 | 0 | 1 | 3 | 6;
  inset?: boolean;
}
