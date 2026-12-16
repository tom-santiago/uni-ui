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
 * Value accepted by `setTheme`:
 * - a built-in theme name (e.g. "dark", "light-high-contrast");
 * - a custom color scheme (MaterialColorScheme).
 */
export type ThemeValue = ThemeName | MaterialColorScheme;

interface ThemeContextValue {
  /** Active color scheme. */
  theme: MaterialColorScheme;
  /** Active theme name ("custom" when a custom scheme is used). */
  themeName: string;
  /** Swaps the theme at runtime. */
  setTheme: (value: ThemeValue) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  /**
   * Initial theme. Without a value it follows the system scheme
   * (light → "light", dark → "dark"), like on web.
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
  // "Follow system" theme until the app (or the user via setTheme) picks one.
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
    throw new Error("useTheme must be used within a ThemeProvider.");
  }

  return context;
}

/**
 * Tolerant variant: returns `null` outside a ThemeProvider.
 * Used by theme-neutral components (e.g. View without `color`), which
 * work without a theme and only read colors when available.
 * @internal
 */
export function useThemeOptional(): ThemeContextValue | null {
  return useContext(ThemeContext);
}