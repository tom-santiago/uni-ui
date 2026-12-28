import React from "react";
import {
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text as RNText,
  TouchableWithoutFeedback,
  View as RNView,
  type TextStyle,
} from "react-native";

import {
  getNativeShadowStyle,
  SHAPE_FULL_RADIUS,
  SHAPE_RADII,
  TYPE_SCALE,
} from "uni-ui-core";

import { useThemeOptional } from "../../theme/ThemeProvider";
import { LIGHT } from "../../theme/lightScheme";
import { resolveThemeColor } from "../../theme/themeColors";
import { Button, type ButtonProps } from "../Button";
import { CloseIcon } from "../../icons";

/**
 * Dialog variants, following Material Design 3:
 * - `basic`: centered box with a 28dp radius, width between 280dp and 560dp.
 * - `fullscreen`: fills the whole screen, with fixed header and actions bar.
 */
export type DialogsVariant = "basic" | "fullscreen";

/**
 * Dialog sizes (apply to the max width of the `basic` variant):
 * - `small`: minimum width (280).
 * - `medium`: intermediate width (400).
 * - `large`: maximum width (560).
 */
export type DialogsSize = "small" | "medium" | "large";

/**
 * Configuration for each dialog action button.
 *
 * Extends the native `Button` props (`variant`, `color`, `dimension`,
 * `disabled`, `loading`, `padding`, etc.) — the Button's web-only fields
 * (`className`, `type`) do not exist in RN. `isShow` controls
 * visibility; `onClick` is called and then the dialog closes
 * (same behavior as `onClose`).
 */
export interface DialogsButtonConfig extends ButtonProps {
  /** Renders the button only when `true`. */
  isShow?: boolean;
}

/** Pair of action buttons: `left` and `right` of the actions bar. */
export interface DialogsButtons {
  left?: DialogsButtonConfig;
  right?: DialogsButtonConfig;
}

export interface DialogsProps {
  /** Dialog body content (text, lists, forms, etc.). */
  children?: React.ReactNode;
  /** Dialog title; when set, becomes `accessibilityRole="header"`. */
  title?: React.ReactNode;
  /** Highlight icon in the header. Default: close icon. */
  icon?: React.ReactNode;
  /** Action buttons (`left` and `right`). Omit to skip rendering the bar. */
  buttons?: DialogsButtons;
  /**
   * Action button layout in the `basic` variant:
   * - `"column"` (default): stacked, one on top of the other,
   *   full width with pill radius (M3 default).
   * - `"row"`: side by side, aligned per `buttonsActionsPosition`.
   * In the `fullscreen` variant actions are always in a row.
   */
  buttonsActionsDirection?: "column" | "row";
  /**
   * Horizontal position of the action buttons when `buttonsActionsDirection`
   * is `"row"`:
   * - `"between"` (default): one button at each end (equivalent to
   *   `space-between`).
   * - `"end"`: the buttons together, side by side at the end
   *   (equivalent to `flex-end`; M3 default).
   */
  buttonsActionsPosition?: "between" | "end";
  /** controls whether the dialog is open. */
  open?: boolean;
  /** called on close (Android back, scrim tap, close button, or actions). */
  onClose?: () => void;
  /** Dialog variant. Default: `basic`. */
  variant?: DialogsVariant;
  /** Max width of the `basic` variant. Default: `medium`. */
  size?: DialogsSize;
  /**
   * When `true`, tapping the scrim (the dark area around) closes the
   * dialog. Default: `true`.
   */
  closeOnScrimClick?: boolean;
  /**
   * When `true`, the Android "back" button closes the dialog
   * (native equivalent of the web `Escape` key).
   * Default: `true`.
   */
  closeOnEscape?: boolean;
}

/** Max box width per size (px) — same scale as the web CSS. */
const SIZE_MAX_WIDTH: Record<DialogsSize, number> = {
  small: 280,
  medium: 400,
  large: 560,
};

// M3 fallbacks ("light" scheme) for use outside a ThemeProvider.
const FALLBACK = {
  primary: LIGHT.primary,
  onSurface: LIGHT.onSurface,
  onSurfaceVariant: LIGHT.onSurfaceVariant,
  surfaceContainerHigh: LIGHT.surfaceContainerHigh,
  shadow: LIGHT.shadow,
};

const TITLE_TYPE = TYPE_SCALE["title-large"];

/**
 * Dialogs — modal dialog following Material Design 3, mirroring the web
 * component (`packages/react/src/components/Dialogs`).
 *
 * Rendered with React Native's `Modal` (scrim + fade); the Android
 * "back" button closes the dialog when `closeOnEscape`.
 *
 * Variants:
 * - `basic`: centered box (radius 28, max width 280–560);
 * - `fullscreen`: full screen with fixed header and actions bar.
 *
 * @example
 * ```tsx
 * <Dialogs
 *   open={open}
 *   onClose={() => setOpen(false)}
 *   title="Discard changes?"
 *   buttons={{
 *     left: { isShow: true, label: "Cancel", variant: "text" },
 *     right: { isShow: true, label: "Discard", variant: "filled" },
 *   }}
 * />
 * ```
 */
export const Dialogs = React.memo(function Dialogs({
  children,
  title,
  icon,
  buttons,
  buttonsActionsDirection = "column",
  buttonsActionsPosition = "between",
  open = false,
  onClose,
  variant = "basic",
  size = "medium",
  closeOnScrimClick = true,
  closeOnEscape = true,
}: DialogsProps) {
  const theme = useThemeOptional()?.theme as object | undefined;

  const onSurface =
    resolveThemeColor(theme ?? {}, "on-surface") ?? FALLBACK.onSurface;
  const onSurfaceVariant =
    resolveThemeColor(theme ?? {}, "on-surface-variant") ??
    FALLBACK.onSurfaceVariant;
  const surface =
    resolveThemeColor(theme ?? {}, "surface-container-high") ??
    FALLBACK.surfaceContainerHigh;
  const primary = resolveThemeColor(theme ?? {}, "primary") ?? FALLBACK.primary;

  const isFullscreen = variant === "fullscreen";

  const handleRequestClose = React.useCallback(() => {
    onClose?.();
  }, [onClose]);

  const leftButton = buttons?.left;
  const rightButton = buttons?.right;
  const hasActions = Boolean(leftButton?.isShow || rightButton?.isShow);

  // Row action layout only when requested (basic); fullscreen is always a row.
  const actionsDirection = isFullscreen ? "row" : buttonsActionsDirection;
  const stacked = actionsDirection === "column";

  const elevation = React.useMemo(
    () =>
      getNativeShadowStyle(
        4,
        resolveThemeColor(theme ?? {}, "shadow") ?? FALLBACK.shadow,
      ),
    [theme],
  );

  // Action button click: runs the Button callback and closes the dialog
  const handleActionClick = React.useCallback(
    (onClick?: ButtonProps["onClick"]) => () => {
      onClick?.();
      handleRequestClose();
    },
    [handleRequestClose],
  );

  const titleStyle = React.useMemo<TextStyle>(
    () => ({
      flex: 1,
      fontSize: TITLE_TYPE.fontSize,
      lineHeight: TITLE_TYPE.lineHeight,
      letterSpacing: TITLE_TYPE.letterSpacing,
      fontWeight: TITLE_TYPE.fontWeight as TextStyle["fontWeight"],
      color: onSurface,
    }),
    [onSurface],
  );

  const renderAction = (
    btn: DialogsButtonConfig | undefined,
    fallbackVariant: "text" | "filled",
  ) => {
    if (!btn?.isShow) return null;
    return (
      <Button
        variant={btn.variant ?? fallbackVariant}
        color={btn.color}
        disabled={btn.disabled}
        loading={btn.loading}
        label={btn.label ?? ""}
        padding={btn.padding}
        dimension={btn.dimension}
        leftIcon={btn.leftIcon}
        rightIcon={btn.rightIcon}
        onClick={handleActionClick(btn.onClick)}
        // Stacked (M3 default in basic): pill radius — `style` is applied
        // after the Button's base style, overriding the `padding` radius
        // (same cascade as the CSS `.actionsStacked .actionButton`).
        style={stacked ? { borderRadius: SHAPE_FULL_RADIUS } : btn.style}
      />
    );
  };

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={closeOnEscape ? handleRequestClose : undefined}
      statusBarTranslucent={isFullscreen}
      accessibilityViewIsModal
    >
      {/* Scrim: tapping the dark area closes when `closeOnScrimClick`; the
          dialog box is wrapped in a no-op touch handler that absorbs taps
          on the content (tapping the body does not close the dialog). */}
      <Pressable
        style={[styles.scrim, !isFullscreen && { padding: 24 }]}
        onPress={closeOnScrimClick ? handleRequestClose : undefined}
      >
        <TouchableWithoutFeedback
          // No-op that guarantees absorption even without `closeOnScrimClick`.
          onPress={() => {}}
        >
          <RNView
            style={[
              styles.dialog,
              isFullscreen
                ? [
                    styles.dialogFullscreen,
                    // Breathing room for the notch/status bar (no external SafeArea).
                    { paddingTop: StatusBar.currentHeight ?? 48 },
                  ]
                : [styles.dialogBasic, elevation],
              { maxWidth: isFullscreen ? SIZE_MAX_WIDTH.large : SIZE_MAX_WIDTH[size] },
              { backgroundColor: surface },
            ]}
          >
            {/* DOM order: title first (reading/tab order), close button
                last, on the right (M3 pattern). */}
            <RNView
              style={[styles.header, isFullscreen && styles.headerFullscreen]}
            >
              {title != null && (
                <RNText style={titleStyle} numberOfLines={2} accessibilityRole="header">
                  {title}
                </RNText>
              )}
              <Pressable
                onPress={handleRequestClose}
                style={[styles.iconButton, { borderColor: primary }]}
                accessibilityRole="button"
                accessibilityLabel="Close dialog"
                hitSlop={6}
              >
                {icon ?? <CloseIcon size={18} color={onSurfaceVariant} />}
              </Pressable>
            </RNView>

            {children != null && (
              <RNView style={[styles.body, isFullscreen && styles.bodyFullscreen]}>
                {children}
              </RNView>
            )}

            {hasActions && (
              <RNView
                style={[
                  stacked
                    ? styles.actionsStacked
                    : buttonsActionsPosition === "end"
                      ? styles.actionsEnd
                      : styles.actions,
                  isFullscreen && styles.actionsFullscreen,
                ]}
              >
                {renderAction(leftButton, "text")}
                {renderAction(rightButton, "filled")}
              </RNView>
            )}
          </RNView>
        </TouchableWithoutFeedback>
      </Pressable>
    </Modal>
  );
});

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  dialog: {
    width: "100%",
    overflow: "hidden",
  },
  dialogBasic: {
    borderRadius: SHAPE_RADII.extra_large,
  },
  dialogFullscreen: {
    height: "100%",
    borderRadius: SHAPE_RADII.none,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 24,
    paddingHorizontal: 24,
  },
  headerFullscreen: {
    minHeight: 56,
    paddingTop: 8,
    paddingBottom: 8,
  },
  iconButton: {
    width: 28,
    height: 28,
    padding: 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderRadius: 14,
    backgroundColor: "transparent",
  },
  body: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  bodyFullscreen: {
    flex: 1,
    paddingVertical: 8,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    padding: 24,
  },
  actionsEnd: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
    padding: 24,
  },
  actionsStacked: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 8,
    padding: 24,
  },
  actionsFullscreen: {
    minHeight: 56,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
});