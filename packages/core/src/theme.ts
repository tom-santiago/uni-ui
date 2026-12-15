import materialThemeJson from "./default-theme.json";

export type ThemeName =
  | "light"
  | "light-medium-contrast"
  | "light-high-contrast"
  | "dark"
  | "dark-medium-contrast"
  | "dark-high-contrast";

/**
 * Estrutura de um esquema de cores do Material Theme Builder.
 */
export interface MaterialColorScheme {
  primary: string;
  surfaceTint: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;

  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;

  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;

  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;

  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;

  outline: string;
  outlineVariant: string;
  shadow: string;
  scrim: string;

  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;

  primaryFixed: string;
  onPrimaryFixed: string;
  primaryFixedDim: string;
  onPrimaryFixedVariant: string;

  secondaryFixed: string;
  onSecondaryFixed: string;
  secondaryFixedDim: string;
  onSecondaryFixedVariant: string;

  tertiaryFixed: string;
  onTertiaryFixed: string;
  tertiaryFixedDim: string;
  onTertiaryFixedVariant: string;

  surfaceDim: string;
  surfaceBright: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
}

export interface MaterialThemeJson {
  description: string;
  seed: string;

  coreColors: Record<string, string>;

  extendedColors: unknown[];

  schemes: Record<ThemeName, MaterialColorScheme>;

  palettes: Record<string, Record<string, string>>;
}

/**
 * Tema padrão exportado pelo Material Theme Builder.
 *
 * O JSON deve seguir a mesma estrutura.
 */
export const defaultMaterialTheme = materialThemeJson as MaterialThemeJson;

/**
 * Converte um esquema em variáveis CSS.
 *
 * Exemplo:
 * primary -> --md-sys-color-primary
 */
export function schemeToCssVars(
  scheme: MaterialColorScheme,
): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [key, value] of Object.entries(scheme)) {
    const cssKey = key.replace(
      /[A-Z]/g,
      (letter) => `-${letter.toLowerCase()}`,
    );

    vars[`--md-sys-color-${cssKey}`] = value;
  }

  return vars;
}

/**
 * Temas disponíveis por padrão.
 */
export const themes = {
  light: defaultMaterialTheme.schemes.light,
  "light-medium-contrast":
    defaultMaterialTheme.schemes["light-medium-contrast"],
  "light-high-contrast": defaultMaterialTheme.schemes["light-high-contrast"],

  dark: defaultMaterialTheme.schemes.dark,
  "dark-medium-contrast": defaultMaterialTheme.schemes["dark-medium-contrast"],
  "dark-high-contrast": defaultMaterialTheme.schemes["dark-high-contrast"],
} satisfies Record<ThemeName, MaterialColorScheme>;
