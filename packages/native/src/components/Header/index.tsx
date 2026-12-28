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
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor } from "../../theme/themeColors";
import { CloseIcon, MenuIcon } from "../../icons";

/** Navigation link shown in the Header drawer. */
export interface HeaderLink {
  /** Link label. */
  label: string;
  /**
   * Link destination. RN has no `<a>`: on press the link is opened via
   * `Linking` (web URLs/deep links), *unless* `onPress` is provided.
   */
  href: string;
  /** Optional callback — when present, it replaces `Linking`. */
  onPress?: () => void;
}

export interface HeaderProps {
  /** Logo or icon on the left. */
  logo?: React.ReactNode;
  /** Brand name / title. */
  title?: string;
  /** Navigation links (shown as drawer rows on mobile). */
  links?: HeaderLink[];
  /** Actions on the right (buttons, avatars, etc.). */
  actions?: React.ReactNode;
  /**
   * Extra content shown in the drawer, right below the links
   * (e.g. a collapsed `<SideMenu>`). Same semantics as web.
   */
  children?: React.ReactNode;
  /**
   * Bar shadow/elevation. Shapes accepted from web:
   * `"none"` removes the shadow; `ShadowProps` with `theme` uses the
   * preset level (`sm` → 1, `md` → 2, `lg` → 3). CSS forms
   * (`"0 2px 8px ..."`) and numeric `position`/`blur` have no simple
   * native analogue and fall back to the default level (`md`).
   */
  shadow?: ShadowProps | string;
  /** Custom bar/drawer dimensions (numbers = px only in RN). */
  dimension?: DimensionProps;
  /** Extra container style (replaces web `className`). */
  style?: StyleProp<ViewStyle>;
  /** Extra title style. */
  titleStyle?: StyleProp<TextStyle>;
}

/** Converts `shadow` (web API) into an M3 elevation level. */
function resolveElevationLevel(shadow?: ShadowProps | string): ElevationLevel {
  if (shadow === "none") return 0;
  if (typeof shadow === "string") {
    if (shadow === "sm") return 1;
    if (shadow === "lg") return 3;
    if (shadow === "md") return 2;
    return 2; // CSS string: no RN analogue — web default level (`md`).
  }
  const themeLevel = shadow?.theme;
  if (!themeLevel || themeLevel === "none") return 0;
  if (themeLevel === "sm") return 1;
  if (themeLevel === "lg") return 3;
  return 2;
}

const DRAWER_DEFAULT_WIDTH = 300;

/**
 * Header — Material 3 navigation bar (top app bar) for React Native.
 *
 * Differences vs web (`packages/react`):
 * - Web's scroll-based elevation (shadow only after scrolling) is not
 *   applied: in RN the Header does not know the parent's scroll, so the
 *   shadow is static (controlled by the `shadow` prop).
 * - The `matchMedia("(max-width: 768px)")` detection is gone: in RN the
 *   layout adapts by itself — links live in a drawer opened by the
 *   hamburger button, which works at any screen size.
 * - Links are not `<a>`: they become `Pressable` with `onPress`. Without
 *   a callback, `href` is opened via `Linking` (deep links / web URLs).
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
  dimension,
  style,
  titleStyle,
}: HeaderProps) {
  const themeCtx = useThemeOptional();
  const theme = themeCtx?.theme;
  // Padding for the notch/status bar (same pattern as Dialogs — without
  // an external `react-native-safe-area-context` dependency).
  const statusBarHeight = StatusBar.currentHeight ?? 0;
  const [menuOpen, setMenuOpen] = useState(false);

  // Bar elevation (replaces web CSS shadow with a native shadow).
  const elevationLevel = resolveElevationLevel(shadow);
  const barShadow = useMemo(
    () =>
      elevationLevel === 0
        ? undefined
        : getNativeShadowStyle(elevationLevel, theme?.outline ?? LIGHT.shadow),
    [elevationLevel, theme?.outline],
  );

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const openMenu = useCallback(() => setMenuOpen(true), []);

  // Drawer link: item callback or opening via Linking.
  const handleLinkPress = useCallback(
    (link: HeaderLink) => {
      closeMenu();
      if (link.onPress) {
        link.onPress();
        return;
      }
      Linking.openURL(link.href).catch(() => {
        // Nonexistent deep link/invalid URL — silent, like a broken
        // `href` that does not navigate on web.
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
              { color: theme?.onSurface ?? LIGHT.onSurface },
              titleStyle,
            ]}
          >
            {title}
          </RNText>
        ) : null}
      </RNView>
    ) : null;

  const surface = useMemo(
    () => resolveThemeColor(theme ?? {}, "surface") ?? LIGHT.surface,
    [theme],
  );
  const onSurfaceVariant = theme?.onSurfaceVariant ?? LIGHT.onSurfaceVariant;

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
          accessibilityLabel={menuOpen ? "Close menu" : "Open menu"}
          hitSlop={8}
          onPress={openMenu}
          style={({ pressed }) => [
            styles.hamburger,
            pressed && { opacity: 0.6 },
          ]}
        >
          <MenuIcon size={24} color={theme?.onSurface ?? LIGHT.onSurface} />
        </Pressable>
      </RNView>

      {/* Side drawer (all screens — web shows the drawer only at
          ≤768px; in RN the layout adapts and the hamburger is always useful). */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeMenu}
      >
        <RNView style={styles.drawerRoot}>
          {/* Backdrop: tap closes the drawer */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            style={styles.backdrop}
            onPress={closeMenu}
          />
          <RNView
            accessibilityRole="dialog"
            accessibilityLabel={title ?? "Navigation menu"}
            style={[
              styles.drawer,
              { backgroundColor: surface, width: drawerWidth },
            ]}
          >
            <RNView style={styles.drawerHeader}>
              {brandNode}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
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
                        { color: theme?.onSurface ?? LIGHT.onSurface },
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
    backgroundColor: "rgba(0, 0, 0, 0.32)", // 32% scrim — same as Dialogs.
  },
  drawer: {
    flex: 1,
    maxWidth: "85%",
    paddingTop: 64, // status bar/notch padding — same pattern as Dialogs.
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

// `React.memo` loses the component's return typing; the signature is
// reasserted (the component stays memoized — Form/web pattern).
export const Header = React.memo(HeaderInner) as typeof HeaderInner;
