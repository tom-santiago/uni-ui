import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme, type ColorSchemeName } from "react-native";

import {
  themes,
  type MaterialColorScheme,
  type ThemeName,
} from "uni-ui-core";

/**
 * Valor aceito por `setTheme`:
 * - um nome de tema embutido (ex: "dark", "light-high-contrast");
 * - um esquema de cores customizado (MaterialColorScheme).
 */
export type ThemeValue = ThemeName | MaterialColorScheme;

interface ThemeContextValue {
  /** Esquema de cores ativo. */
  theme: MaterialColorScheme;
  /** Nome do tema ativo ("custom" quando um esquema customizado é usado). */
  themeName: string;
  /** Troca o tema em runtime. */
  setTheme: (value: ThemeValue) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  /**
   * Tema inicial. Sem valor, segue o esquema do sistema
   * (light → "light", dark → "dark"), como no web.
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

function systemThemeName(scheme: ColorSchemeName | null): ThemeName {
  return scheme === "dark" ? "dark" : "light";
}

export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  // Tema "seguir sistema" até o app (ou o usuário via setTheme) escolher um.
  const [manual, setManual] = useState<ThemeValue | null>(
    theme ?? null,
  );

  const current = useMemo(
    () =>
      resolveTheme(manual ?? systemThemeName(systemScheme)),
    [manual, systemScheme],
  );

  const setTheme = useCallback((value: ThemeValue) => {
    setManual(value);
  }, []);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      theme: current.scheme,
      themeName: current.name,
      setTheme,
    }),
    [current, setTheme],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme deve ser utilizado dentro de um ThemeProvider.");
  }

  return context;
}

/**
 * Variante tolerante: retorna `null` fora de um ThemeProvider.
 * Usada por componentes neutros (ex.: View sem `color`), que funcionam
 * sem tema e só-leem as cores quando disponíveis.
 * @internal
 */
export function useThemeOptional(): ThemeContextValue | null {
  return useContext(ThemeContext);
}