/**
 * Scroll lock with a reference counter.
 *
 * The problem this utility solves: when two or more modals
 * (e.g. two `TimePicker`s with `variant="modal"`) open at the same time,
 * each one saves the "original" `body.style.overflow` value and restores it
 * in the cleanup. Since the second modal saves the value already modified by
 * the first one (`"hidden"`), the cleanup order can leave the body with
 * `overflow: hidden` even after all modals close — page scroll stays
 * broken until reload.
 *
 * The solution is a shared reference counter: each modal that opens
 * increments the counter and only the first one applies the lock; each
 * modal that closes decrements it and only the last one releases the lock.
 * This way any number of simultaneous modals works correctly.
 */

let lockCount = 0;
let originalOverflow: string | null = null;

/**
 * Enables the body scroll lock. Must be called in pairs with
 * `releaseScrollLock` (e.g. inside a `useEffect` and its cleanup).
 */
export function lockScroll(): void {
  if (lockCount === 0) {
    originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;
}

/**
 * Releases the body scroll lock. The lock is only removed when the last
 * modal that enabled it closes.
 */
export function releaseScrollLock(): void {
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = originalOverflow ?? "";
    originalOverflow = null;
  }
}
