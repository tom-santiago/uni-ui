import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  schemeToCssVars,
  themes,
  type MaterialColorScheme,
  type ThemeName,
} from "uni-ui-core";

import "./css/base.css";
import "./css/states.css";
import "./css/themes.css";

import "./css/shapeRadius.css";
import "./css/typography.css";
import "./css/motion.css";
import "./css/padding.css";
import "./css/elevation.css";

/**
 * Valor aceito por `setTheme`:
 * - um nome de tema embutido (ex: "dark", "light-high-contrast");
 * - ou um esquema de cores customizado (MaterialColorScheme).
 */
export type ThemeValue = ThemeName | MaterialColorScheme;

interface ThemeContextValue {
  /** Esquema de cores ativo. */
  theme: MaterialColorScheme;
  /** Nome do tema ativo ("custom" quando um esquema customizado é usado). */
  themeName: string;
  /**
   * Troca o tema em runtime.
   * Aceita um nome de tema embutido ou um esquema customizado.
   */
  setTheme: (value: ThemeValue) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  /**
   * Tema inicial.
   * Aceita um nome de tema embutido ou um esquema customizado.
   * Pode ser trocado em runtime via `setTheme` do `useTheme()`.
   */
  theme?: ThemeValue;
  children: ReactNode;
}

function resolveTheme(value: ThemeValue): {
  scheme: MaterialColorScheme;
  name: string;
} {
  if (typeof value === "string") {
    return { scheme: themes[value], name: value };
  }
  return { scheme: value, name: "custom" };
}

export function ThemeProvider({
  theme = "dark",
  children,
}: ThemeProviderProps) {
  const [current, setCurrent] = useState(() => resolveTheme(theme));

  const setTheme = useCallback((value: ThemeValue) => {
    setCurrent(resolveTheme(value));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const vars = schemeToCssVars(current.scheme);

    for (const [key, value] of Object.entries(vars)) {
      root.style.setProperty(key, value);
    }

    // Sombra automática: tema claro → sombra escura, tema dark → sombra clara.
    // As elevações (--md-sys-elevation-level*) usam --md-sys-color-shadow,
    // então sobrescrevê-la aqui adapta a cor da sombra a qualquer tema.
    const isDark = current.name.startsWith("dark");
    root.style.setProperty(
      "--md-sys-color-shadow",
      isDark ? "var(--md-ref-palette-white)" : "var(--md-ref-palette-black)",
    );

    root.style.colorScheme = isDark ? "dark" : "light";
  }, [current]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: current.scheme,
      themeName: current.name,
      setTheme,
    }),
    [current, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme deve ser utilizado dentro de um ThemeProvider.");
  }

  return context;
}
