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
  /** Logo ou ícone à esquerda */
  logo?: React.ReactNode;
  /** Nome da marca / título */
  title?: string;
  /** Links de navegação */
  links?: HeaderLink[];
  /** Ações à direita (botões, avatares, etc.) */
  actions?: React.ReactNode;
  /**
   * Conteúdo extra exibido apenas no drawer mobile, logo abaixo dos
   * links de navegação (ex.: um <SideMenu> colapsado).
   * Não é renderizado na barra de navegação do desktop.
   */
  children?: React.ReactNode;
  /**
   * Sombra do header.
   * - Objeto `ShadowProps` com `theme` (usa a sombra pré-definida do tema):
   *   `shadow={{ theme: "md" }}` → `var(--shadow-md)`.
   *   `shadow={{ theme: "none" }}` → remove a sombra.
   * - Objeto `ShadowProps` (controle total):
   *   `shadow={{ position: { vertical: 2 }, blur: 8, opacity: 0.15 }}`
   * - String nomeada (`"sm"`, `"md"`, `"lg"`, em qualquer maiúscula):
   *   usa a sombra do tema (`--shadow-lg`).
   * - String numérica (ex: `"99"`): usa a sombra numerada do tema.
   * - String CSS: qualquer valor de `box-shadow`
   *   (ex: "0 2px 8px rgba(0,0,0,0.15)").
   */
  shadow?: ShadowProps | string;
  /** Classe CSS extra */
  className?: string;
}

/** Breakpoint mobile do CSS (drawer) — fonte única em JS e CSS. */
const MOBILE_BREAKPOINT = "(max-width: 768px)";

/**
 * Header — barra de navegação Material 3 com drawer mobile.
 *
 * - Desktop: barra sticky; a sombra só aparece após rolar (elevação M3
 *   de Top App Bar — flat no topo, elevada no scroll).
 * - Mobile (≤ 768px): hamburger + drawer lateral renderizado em portal
 *   (imune a stacking contexts de ancestors com transform/filter).
 * - Drawer acessível: `role="dialog"`, foco movido para dentro ao abrir,
 *   devolvido ao hamburger ao fechar, `inert`/`visibility` escondem do
 *   teclado quando fechado, Escape fecha e o menu se autocorrige ao
 *   cruzar o breakpoint.
 *
 * @example
 * ```tsx
 * <Header
 *   title="Uni UI"
 *   links={[{ label: "Início", href: "/" }]}
 *   actions={<Button label="Entrar" />}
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
  // Elevação M3: sombra só após o usuário rolar a página.
  const [scrolled, setScrolled] = useState(false);
  const [, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  const drawerId = `uni-header-drawer-${useId().replace(/:/g, "")}`;
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  // Portal: overlay/drawer precisam ir para o <body> para o z-index não
  // ser capturado por stacking contexts de ancestors (transform/filter).
  useEffect(() => setMounted(true), []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((prev) => !prev), []);

  // ── Elevação no scroll (comportamento M3 de Top App Bar) ───────────────
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0);
    handleScroll(); // estado inicial correto (página já rolada?)
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ── Breakpoint mobile: fonte única de verdade + autocorreção ───────────
  // Cruzar para desktop com o drawer aberto o fecharia: sem isso o body
  // ficaria com overflow travado permanentemente.
  useEffect(() => {
    const media = window.matchMedia(MOBILE_BREAKPOINT);
    const handleChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      // Saiu do breakpoint mobile com o drawer aberto → fecha (senão o
      // lock de scroll do body ficaria travado para sempre).
      if (!e.matches) closeMenu();
    };
    setIsMobile(media.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closeMenu]);

  // ── Abrir/fechar: foca dentro do drawer, prende o Tab no drawer ────────
  // e devolve ao hamburger. Trap via utilitário compartilhado (mesmo
  // comportamento dos `Dialogs`). O foco é agendado pós-paint e sem
  // scroll: no mesmo frame do clique, o browser devolve o foco ao
  // hamburger após o handler de click rodar.
  useEffect(() => {
    if (!menuOpen) return;
    // O foco entra no drawer só após a transição de abertura (0.3s no
    // CSS): enquanto a animação corre, `visibility`/`inert` ainda
    // impedem foco estável. O trap já está ativo desde o clique, então
    // um Tab antecipado não escapa do drawer.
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

  // ── Escape fecha o menu — escuta ativa só com o drawer aberto ──────────
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, closeMenu]);

  // ── Lock de scroll via utilitário compartilhado ─────────────────────────
  // Mesmos utilitários que Dialogs/TimePicker usam (contador de
  // referência): o drawer coexiste com um Dialog aberto sem deixar o
  // body travado no cleanup.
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
      // Elevação M3 (Top App Bar): no topo, flat; após rolar, ganha a
      // sombra do tema. A sombra é resolvida em `--header-elevation` para
      // o CSS controlar quando aplicá-la — `scrolled` aqui é só gatilho
      // do re-render (a sombra muda no scroll, não o estilo inline).
      "--header-elevation":
        resolveShadow(shadow) ?? "var(--shadow-md, 0 1px 2px rgba(0,0,0,0.05))",
      transition: "box-shadow 0.2s ease",
    }),
    [shadow],
  );

  // Brand compartilhado entre a barra e o drawer (sem duplicar JSX).
  const brandNode =
    logo || title ? (
      <div className={styles.brand}>
        {logo && <div className={styles.logo}>{logo}</div>}
        {title && <span className={styles.title}>{title}</span>}
      </div>
    ) : null;

  // Link de navegação: chave estável (href) — fecha o menu ao clicar.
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
      {/* Overlay (portal: cobre a página inteira sem stacking context) */}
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
        aria-label={title ?? "Menu de navegação"}
        aria-hidden={!menuOpen}
        // `inert`: fechado, sai do fluxo de tabulação e da árvore de
        // acessibilidade (`visibility` no CSS complementa visualmente).
        inert={!menuOpen ? true : undefined}
      >
        <div className={styles.drawerHeader}>
          {brandNode}
          <button
            ref={closeButtonRef}
            className={styles.closeBtn}
            onClick={closeMenu}
            aria-label="Fechar menu"
          >
            ✕
          </button>
        </div>

        <nav className={styles.drawerNav} aria-label="Navegação mobile">
          <ul className={styles.drawerList}>
            {renderLinks(styles.drawerItem, styles.drawerLink)}
          </ul>
        </nav>

        {/* Conteúdo extra (ex.: SideMenu) — apenas no drawer mobile */}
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
        {/* Logo + Título */}
        {brandNode}

        {/* Navegação desktop */}
        <nav className={styles.nav} aria-label="Navegação principal">
          <ul className={styles.navList}>
            {renderLinks(styles.navItem, styles.navLink)}
          </ul>
        </nav>

        {/* Ações à direita */}
        {actions && <div className={styles.actions}>{actions}</div>}

        {/* Botão hamburger (mobile) */}
        <button
          ref={hamburgerRef}
          className={styles.hamburger}
          onClick={toggleMenu}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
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

      {/* Overlay + drawer em portal: z-index confiável em qualquer tree */}
      {mounted && createPortal(drawer, document.body)}
    </>
  );
}

// `React.memo` perde tipagem de retorno do componente; a assinatura é
// reafirmada (o componente continua memoizado — padrão do Form).
export const Header = React.memo(HeaderInner) as typeof HeaderInner;

