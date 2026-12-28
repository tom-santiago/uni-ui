import { themes } from "uni-ui-core";

/**
 * Light scheme used as the color fallback when no ThemeProvider is mounted.
 *
 * Single source of truth: the schemes in `uni-ui-core` are synced from the
 * web stylesheet (`packages/react/src/styles/css/themes.css`), which is the
 * reference palette of the project. Components must never hardcode hex
 * colors — always resolve tokens through `resolveThemeColor`/the theme
 * object and fall back to `LIGHT`.
 */
export const LIGHT = themes.light;