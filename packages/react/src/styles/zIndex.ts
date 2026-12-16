/**
 * Library stacking layers (z-index) — single source of truth.
 *
 * Values chosen so overlays always resolve in the order:
 * Header drawer < modals (Dialogs/TimePicker/DatePicker) <
 * Loading (global feedback), with the scroll hint indicator on top.
 *
 * Note: CSS Modules cannot import these numbers at build time; the values
 * are replicated in the corresponding `.module.css` files
 * (see the `z-index (tokens)` comments in each one).
 * Change here, change there.
 */

/** Header sticky bar (sits above page content). */
export const Z_HEADER_BAR = 100;

/** Dark overlay behind the Header mobile drawer. */
export const Z_DRAWER_OVERLAY = 200;

/** Header mobile drawer (above its own overlay). */
export const Z_DRAWER = 300;

/** Modals: Dialogs, TimePicker, DatePicker (scrim + box). */
export const Z_MODAL = 1000;

/**
 * Loading in overlay mode: covers the whole page, just above modals
 * (global feedback beats any overlay).
 */
export const Z_LOADING_OVERLAY = 9999;

/**
 * Scroll hint indicator: transient notification, on top of all layers.
 */
export const Z_SCROLL_HINT = 9000;