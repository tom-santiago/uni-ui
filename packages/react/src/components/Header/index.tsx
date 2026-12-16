"use client";

import React, {
  useState,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import styles from "./Header.module.css";
import type { ShadowProps } from "uni-ui-core";
import { resolveShadow } from "../../utils/shadow";
import { lockScroll, releaseScrollLock } from "../../utils/scrollLock";
import { trapTabInside } from "../../utils/focusTrap";

export interface HeaderLink {
  label: string;
  href: string;
}

export interface HeaderProps {
  /** Logo or icon on the left */
  logo?: React.ReactNode;
  /** Brand name / title */
  title?: string;
  /** Navigation links */
  links?: HeaderLink[];
  /** Actions on the right (buttons, avatars, etc.) */
  actions?: React.ReactNode;
  /**
   * Extra content shown only in the mobile drawer, right below the
   * navigation links (e.g. a collapsed <SideMenu>).
   * Not rendered in the desktop navigation bar.
   */
  children?: React.ReactNode;
  /**
   * Header shadow.
   * - `ShadowProps` object with `theme` (uses the theme preset shadow):
   *   `shadow={{ theme: "md" }}` -> `var(--shadow-md)`.
   *   `shadow={{ theme: "none" }}` -> removes the shadow.
   * - `ShadowProps` object (full control):
   *   `shadow={{ position: { vertical: 2 }, blur: 8, opacity: 0.15 }}`
   * - Named string (`"sm"`, `"md"`, `"lg"`, case-insensitive):
   *   uses the theme shadow (`--shadow-lg`).
   * - Numeric string (e.g. `"99"`): uses the numbered theme shadow.
   * - CSS string: any `box-shadow` value
   *   (e.g. "0 2px 8px rgba(0,0,0,0.15)").
   */
  shadow?: ShadowProps | string;
  /** Additional CSS class. */
  className?: string;
}

/** Mobile breakpoint from the CSS (drawer) - single source of truth for JS and CSS. */
const MOBILE_BREAKPOINT = "(max-width: 768px)";

/**
 * Header - Material 3 navigation bar with a mobile drawer.
 *
 * - Desktop: sticky bar; the shadow only appears after scrolling (M3
 *   Top App Bar elevation - flat at the top, elevated on scroll).
 * - Mobile (<= 768px): hamburger + side drawer rendered in a portal
 *   (immune to stacking contexts from ancestors with transform/filter).
 * - Accessible drawer: `role="dialog"`, focus moved inside on open,
 *   returned to the hamburger on close, `inert`/`visibility` hide it
 *   from the keyboard when closed, Escape closes it and the menu
 *   self-corrects when crossing the breakpoint.
 *
 * @example
 * ```tsx
 * <Header
 *   title="Uni UI"
 *   links={[{ label: "Home", href: "/" }]}
 *   actions={<Button label="Sign in" />}
 * />
 * ```
 */
function HeaderInner({
  logo,
  title,
  links = [],
  actions,
  children,
  shadow,
  className,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  // M3 elevation: shadow only after the user scrolls the page.
  const [scrolled, setScrolled] = useState(false);
  const [, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  const drawerId = `uni-header-drawer-${useId().replace(/:/g, "")}`;
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  // Portal: overlay/drawer must go to <body> so the z-index is not
  // captured by ancestor stacking contexts (transform/filter).
  useEffect(() => setMounted(true), []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((prev) => !prev), []);

  // ── Elevation on scroll (M3 Top App Bar behavior) ──────────────────────
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0);
    handleScroll(); // correct initial state (page already scrolled?)
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ── Mobile breakpoint: single source of truth + self-correction ────────
  // Crossing to desktop with the drawer open would close it: without this
  // the body would stay with overflow locked permanently.
  useEffect(() => {
    const media = window.matchMedia(MOBILE_BREAKPOINT);
    const handleChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      // Left the mobile breakpoint with the drawer open -> close, otherwise
      // the body scroll lock would stay locked forever.
      if (!e.matches) closeMenu();
    };
    setIsMobile(media.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closeMenu]);

  // ── Open/close: focus inside the drawer, trap Tab in the drawer ────────
  // and return it to the hamburger. Trap via shared utility (same
  // behavior as `Dialogs`). Focus is scheduled post-paint without
  // scroll: in the same frame as the click, the browser returns focus to
  // the hamburger after the click handler runs.
  useEffect(() => {
    if (!menuOpen) return;
    // Focus enters the drawer only after the opening transition (0.3s in
    // CSS): while the animation runs, `visibility`/`inert` still
    // prevent stable focus. The trap is already active since the click,
    // so an early Tab cannot escape the drawer.
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    }, 320);
    const releaseTrap = trapTabInside(drawerRef);
    return () => {
      window.clearTimeout(focusTimer);
      releaseTrap();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  // ── Escape closes the menu - listener active only with the drawer open ──
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, closeMenu]);

  // ── Scroll lock via shared utility ──────────────────────────────────────
  // Same utilities Dialogs/TimePicker use (reference counter): the drawer
  // coexists with an open Dialog without leaving the body locked
  // on cleanup.
  useEffect(() => {
    if (!menuOpen) return;
    lockScroll();
    return () => releaseScrollLock();
  }, [menuOpen]);

  const headerClasses = useMemo(
    () =>
      [styles.header, className, scrolled ? styles.header_scrolled : ""]
        .filter(Boolean)
        .join(" "),
    [className, scrolled],
  );

  const headerStyle = useMemo<React.CSSProperties>(
    () => ({
      // M3 elevation (Top App Bar): flat at the top; after scrolling, it
      // gains the theme shadow. The shadow is resolved into
      // `--header-elevation` so the CSS controls when to apply it -
      // `scrolled` here is just the re-render trigger (the shadow changes
      // on scroll, not the inline style).
      "--header-elevation":
        resolveShadow(shadow) ?? "var(--shadow-md, 0 1px 2px rgba(0,0,0,0.05))",
      transition: "box-shadow 0.2s ease",
    }),
    [shadow],
  );

  // Brand shared between the bar and the drawer (no duplicated JSX).
  const brandNode =
    logo || title ? (
      <div className={styles.brand}>
        {logo && <div className={styles.logo}>{logo}</div>}
        {title && <span className={styles.title}>{title}</span>}
      </div>
    ) : null;

  // Navigation link: stable key (href) - closes the menu on click.
  const renderLinks = (itemClass: string, linkClass: string) =>
    links.map((link, i) => (
      <li key={`${link.href}-${i}`} className={itemClass}>
        <a href={link.href} className={linkClass} onClick={closeMenu}>
          {link.label}
        </a>
      </li>
    ));

  const drawer = (
    <>
      {/* Overlay (portal: covers the whole page without a stacking context) */}
      <div
        className={`${styles.overlay} ${menuOpen ? styles.overlayVisible : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Drawer lateral (mobile) */}
      <aside
        ref={drawerRef}
        id={drawerId}
        className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ""}`}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-label={title ?? "Navigation menu"}
        aria-hidden={!menuOpen}
        // `inert`: when closed, leaves the tab flow and accessibility
        // tree (`visibility` in CSS complements it visually).
        inert={!menuOpen ? true : undefined}
      >
        <div className={styles.drawerHeader}>
          {brandNode}
          <button
            ref={closeButtonRef}
            className={styles.closeBtn}
            onClick={closeMenu}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        <nav className={styles.drawerNav} aria-label="Mobile navigation">
          <ul className={styles.drawerList}>
            {renderLinks(styles.drawerItem, styles.drawerLink)}
          </ul>
        </nav>

        {/* Extra content (e.g. SideMenu) - only in the mobile drawer */}
        {children && (
          <div className={styles.drawerChildren}>{children}</div>
        )}

        {actions && <div className={styles.drawerActions}>{actions}</div>}
      </aside>
    </>
  );

  return (
    <>
      <header className={headerClasses} style={headerStyle}>
        {/* Logo + title */}
        {brandNode}

        {/* Desktop navigation */}
        <nav className={styles.nav} aria-label="Main navigation">
          <ul className={styles.navList}>
            {renderLinks(styles.navItem, styles.navLink)}
          </ul>
        </nav>

        {/* Actions on the right */}
        {actions && <div className={styles.actions}>{actions}</div>}

        {/* Hamburger button (mobile) */}
        <button
          ref={hamburgerRef}
          className={styles.hamburger}
          onClick={toggleMenu}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls={drawerId}
        >
          <span
            className={`${styles.hamburgerLine} ${
              menuOpen ? styles.hamburgerLineOpen : ""
            }`}
          />
          <span
            className={`${styles.hamburgerLine} ${
              menuOpen ? styles.hamburgerLineOpen : ""
            }`}
          />
          <span
            className={`${styles.hamburgerLine} ${
              menuOpen ? styles.hamburgerLineOpen : ""
            }`}
          />
        </button>
      </header>

      {/* Overlay + drawer in a portal: reliable z-index in any tree */}
      {mounted && createPortal(drawer, document.body)}
    </>
  );
}

// `React.memo` loses the component's return type; the signature is
// reasserted (the component stays memoized - same pattern as Form).
export const Header = React.memo(HeaderInner) as typeof HeaderInner;

