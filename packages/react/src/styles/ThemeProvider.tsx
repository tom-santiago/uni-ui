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
 * Value accepted by `setTheme`:
 * - a built-in theme name (e.g. "dark", "light-high-contrast");
 * - or a custom color scheme (MaterialColorScheme).
 */
export type ThemeValue = ThemeName | MaterialColorScheme;

interface ThemeContextValue {
  /** Active color scheme. */
  theme: MaterialColorScheme;
  /** Active theme name ("custom" when a custom scheme is used). */
  themeName: string;
  /**
   * Switches the theme at runtime.
   * Accepts a built-in theme name or a custom scheme.
   */
  setTheme: (value: ThemeValue) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  /**
   * Initial theme.
   * Accepts a built-in theme name or a custom scheme.
   * Can be switched at runtime via `useTheme()`'s `setTheme`.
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

    // Automatic shadow: light theme -> dark shadow, dark theme -> light shadow.
    // Elevations (--md-sys-elevation-level*) use --md-sys-color-shadow,
    // so overriding it here adapts the shadow color to any theme.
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
    throw new Error("useTheme must be used inside a ThemeProvider.");
  }

  return context;
}
