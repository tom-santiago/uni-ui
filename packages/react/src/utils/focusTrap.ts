/**
 * Focus trap compartilhado para overlays modais (Dialogs, drawer do
 * Header e afins).
 *
 * Enquanto ativo, Tab/Shift+Tab circulam apenas pelos elementos
 * focáveis do container; Shift+Tab no primeiro e Tab no último dão a
 * volta. Elementos fora do fluxo de tab (ex.: `aria-hidden` do painel
 * colapsado) são filtrados.
 */

/** Seletor de elementos focáveis por tag/atributo. */
export const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

/**
 * Registra um listener de `keydown` no container que aprisiona o foco
 * dentro de `containerRef.current`. Retorna uma função de limpeza
 * (design de `useEffect`: chame no cleanup).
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