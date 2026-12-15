import React, { useCallback, useMemo, useState } from "react";
import {
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  StatusBar,
  Text as RNText,
  View as RNView,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import {
  getNativeShadowStyle,
  type DimensionProps,
  type ElevationLevel,
  type ShadowProps,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { resolveThemeColor } from "../../theme/themeColors";
import { CloseIcon, MenuIcon } from "../../icons";

/** Link de navegação exibido no drawer do Header. */
export interface HeaderLink {
  /** Rótulo do link. */
  label: string;
  /**
   * Destino do link. Em RN não existe `<a>`: ao pressionar, o link é
   * aberto via `Linking` (URLs web/deep links), *exceto* quando
   * `onPress` é informado.
   */
  href: string;
  /** Callback opcional — quando presente, substitui o `Linking`. */
  onPress?: () => void;
}

export interface HeaderProps {
  /** Logo ou ícone à esquerda. */
  logo?: React.ReactNode;
  /** Nome da marca / título. */
  title?: string;
  /** Links de navegação (exibidos como linhas do drawer mobile). */
  links?: HeaderLink[];
  /** Ações à direita (botões, avatares, etc.). */
  actions?: React.ReactNode;
  /**
   * Conteúdo extra exibido no drawer, logo abaixo dos links
   * (ex.: um `<SideMenu>` colapsado). Mesma semântica do web.
   */
  children?: React.ReactNode;
  /**
   * Sombra/elevação da barra. Formas aceitas do web:
   * `"none"` remove a sombra; `ShadowProps` com `theme` usa o nível
   * pré-definido (`sm` → 1, `md` → 2, `lg` → 3). Formas CSS
   * (`"0 2px 8px ..."`) e `position`/`blur` numéricos não têm análogo
   * nativo simples e caem no nível padrão (`md`).
   */
  shadow?: ShadowProps | string;
  /** Dimensões customizadas da barra/drawer (apenas números = px em RN). */
  dimension?: DimensionProps;
  /** Estilo adicional do container (substitui o `className` do web). */
  style?: StyleProp<ViewStyle>;
  /** Estilo adicional do título. */
  titleStyle?: StyleProp<TextStyle>;
}

/** Converte `shadow` (API do web) em nível de elevação M3. */
function resolveElevationLevel(shadow?: ShadowProps | string): ElevationLevel {
  if (shadow === "none") return 0;
  if (typeof shadow === "string") {
    if (shadow === "sm") return 1;
    if (shadow === "lg") return 3;
    if (shadow === "md") return 2;
    return 2; // string CSS: sem análogo RN — nível padrão do web (`md`).
  }
  const themeLevel = shadow?.theme;
  if (!themeLevel || themeLevel === "none") return 0;
  if (themeLevel === "sm") return 1;
  if (themeLevel === "lg") return 3;
  return 2;
}

const DRAWER_DEFAULT_WIDTH = 300;

/**
 * Header — barra de navegação (top app bar) Material 3 para React Native.
 *
 * Diferenças em relação ao web (`packages/react`):
 * - A elevação por scroll do web (sombra só após rolar) não é aplicada:
 *   em RN o Header não conhece o scroll do pai, então a sombra é
 *   estática (controlada pela prop `shadow`).
 * - A detecção `matchMedia("(max-width: 768px)")` some: em RN o layout
 *   se adapta sozinho — os links vivem no drawer acionável pelo botão
 *   hamburger, que funciona em qualquer tamanho de tela.
 * - Links não são `<a>`: viram `Pressable` com `onPress`. Sem
 *   callback, o `href` é aberto via `Linking` (deep links / URLs web).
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
  dimension,
  style,
  titleStyle,
}: HeaderProps) {
  const themeCtx = useThemeOptional();
  const theme = themeCtx?.theme;
  // Respiro para o notch/status bar (mesmo padrão dos Dialogs — sem
  // dependência externa de `react-native-safe-area-context`).
  const statusBarHeight = StatusBar.currentHeight ?? 0;
  const [menuOpen, setMenuOpen] = useState(false);

  // Elevação da barra (substitui a sombra CSS do web por sombra nativa).
  const elevationLevel = resolveElevationLevel(shadow);
  const barShadow = useMemo(
    () =>
      elevationLevel === 0
        ? undefined
        : getNativeShadowStyle(elevationLevel, theme?.outline ?? "#000000"),
    [elevationLevel, theme?.outline],
  );

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const openMenu = useCallback(() => setMenuOpen(true), []);

  // Link do drawer: callback do item ou abertura via Linking.
  const handleLinkPress = useCallback(
    (link: HeaderLink) => {
      closeMenu();
      if (link.onPress) {
        link.onPress();
        return;
      }
      Linking.openURL(link.href).catch(() => {
        // Deep link inexistente/URL inválida — silencioso, como um
        // `href` quebrado que não navega na web.
      });
    },
    [closeMenu],
  );

  const brandNode =
    logo || title ? (
      <RNView style={styles.brand}>
        {logo ? <RNView style={styles.logo}>{logo}</RNView> : null}
        {title ? (
          <RNText
            style={[
              styles.title,
              { color: theme?.onSurface ?? "#1c1b1f" },
              titleStyle,
            ]}
          >
            {title}
          </RNText>
        ) : null}
      </RNView>
    ) : null;

  const surface = useMemo(
    () => resolveThemeColor(theme ?? {}, "surface") ?? "#fef7ff",
    [theme],
  );
  const onSurfaceVariant = theme?.onSurfaceVariant ?? "#49454f";

  const barStyle = useMemo<ViewStyle>(
    () => ({
      backgroundColor: surface,
      paddingTop: statusBarHeight,
      paddingHorizontal: 16,
      ...(typeof dimension?.height === "number"
        ? { minHeight: dimension.height }
        : null),
      ...barShadow,
    }),
    [surface, statusBarHeight, dimension?.height, barShadow],
  );

  const drawerWidth =
    typeof dimension?.width === "number" ? dimension.width : DRAWER_DEFAULT_WIDTH;

  return (
    <>
      <RNView style={[styles.bar, barStyle, style]}>
        {brandNode}
        <RNView style={styles.spacer} />
        {actions ? <RNView style={styles.actions}>{actions}</RNView> : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={menuOpen ? "Fechar menu" : "Abrir menu"}
          hitSlop={8}
          onPress={openMenu}
          style={({ pressed }) => [
            styles.hamburger,
            pressed && { opacity: 0.6 },
          ]}
        >
          <MenuIcon size={24} color={theme?.onSurface ?? "#1c1b1f"} />
        </Pressable>
      </RNView>

      {/* Drawer lateral (todas as telas — a web mostra o drawer só em
          ≤768px; em RN o layout se adapta e o hamburger é sempre útil). */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeMenu}
      >
        <RNView style={styles.drawerRoot}>
          {/* Backdrop: toque fecha o drawer */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar menu"
            style={styles.backdrop}
            onPress={closeMenu}
          />
          <RNView
            accessibilityRole="dialog"
            accessibilityLabel={title ?? "Menu de navegação"}
            style={[
              styles.drawer,
              { backgroundColor: surface, width: drawerWidth },
            ]}
          >
            <RNView style={styles.drawerHeader}>
              {brandNode}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar menu"
                hitSlop={8}
                onPress={closeMenu}
                style={({ pressed }) => [
                  styles.closeBtn,
                  pressed && { opacity: 0.6 },
                ]}
              >
                <CloseIcon size={24} color={onSurfaceVariant} />
              </Pressable>
            </RNView>

            {links.length > 0 && (
              <RNView accessibilityRole="menu" style={styles.drawerNav}>
                {links.map((link, i) => (
                  <Pressable
                    key={`${link.href}-${i}`}
                    accessibilityRole="menuitem"
                    onPress={() => handleLinkPress(link)}
                    style={({ pressed }) => [
                      styles.drawerLink,
                      pressed && { opacity: 0.6 },
                    ]}
                  >
                    <RNText
                      style={[
                        styles.drawerLinkLabel,
                        { color: theme?.onSurface ?? "#1c1b1f" },
                      ]}
                    >
                      {link.label}
                    </RNText>
                  </Pressable>
                ))}
              </RNView>
            )}

            {children ? (
              <RNView style={styles.drawerChildren}>{children}</RNView>
            ) : null}

            {actions ? (
              <RNView style={styles.drawerActions}>{actions}</RNView>
            ) : null}
          </RNView>
        </RNView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "500",
  },
  spacer: {
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hamburger: {
    marginLeft: 8,
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  drawerRoot: {
    flex: 1,
    flexDirection: "row",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.32)", // scrim 32% — mesmo dos Dialogs.
  },
  drawer: {
    flex: 1,
    maxWidth: "85%",
    paddingTop: 64, // respiro de status bar/notch — mesmo padrão dos Dialogs.
    paddingHorizontal: 16,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  closeBtn: {
    padding: 4,
  },
  drawerNav: {
    gap: 4,
  },
  drawerLink: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  drawerLinkLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  drawerChildren: {
    marginTop: 12,
  },
  drawerActions: {
    marginTop: "auto",
    paddingTop: 16,
    paddingBottom: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});

// `React.memo` perde tipagem de retorno do componente; a assinatura é
// reafirmada (o componente continua memoizado — padrão do Form/web).
export const Header = React.memo(HeaderInner) as typeof HeaderInner;
