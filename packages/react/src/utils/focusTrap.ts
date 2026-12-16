/**
 * Shared focus trap for modal overlays (Dialogs, the Header drawer, etc.).
 *
 * While active, Tab/Shift+Tab cycle only through the container's focusable
 * elements; Shift+Tab on the first and Tab on the last wrap around.
 * Elements outside the tab flow (e.g. `aria-hidden` collapsed panels)
 * are filtered out.
 */

/** Selector for focusable elements by tag/attribute. */
export const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

/**
 * Registers a `keydown` listener on the container that traps focus
 * inside `containerRef.current`. Returns a cleanup function
 * (`useEffect`-style: call it in the cleanup).
 */
export function trapTabInside(containerRef: {
  current: HTMLElement | null;
}): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Tab") return;
    const container = containerRef.current;
    if (!container) return;

    const focusables = Array.from(
      container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    );

    if (focusables.length === 0) {
      event.preventDefault();
      container.focus();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement;

    if (event.shiftKey) {
      if (active === first || !container.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !container.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  document.addEventListener("keydown", onKeyDown);
  return () => document.removeEventListener("keydown", onKeyDown);
}