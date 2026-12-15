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
import { resolveThemeColor } from "../../theme/themeColors";
import { Button, type ButtonProps } from "../Button";
import { CloseIcon } from "../../icons";

/**
 * Variantes do diálogo, seguindo o Material Design 3:
 * - `basic`: caixa centralizada com raio de 28dp, largura entre 280dp e 560dp.
 * - `fullscreen`: ocupa toda a tela, com cabeçalho e barra de ações fixos.
 */
export type DialogsVariant = "basic" | "fullscreen";

/**
 * Tamanhos do diálogo (aplicam-se à largura máxima da variante `basic`):
 * - `small`: largura mínima (280).
 * - `medium`: largura intermediária (400).
 * - `large`: largura máxima (560).
 */
export type DialogsSize = "small" | "medium" | "large";

/**
 * Configuração de cada botão de ação do diálogo.
 *
 * Estende as props do `Button` nativo (`variant`, `color`, `dimension`,
 * `disabled`, `loading`, `padding` etc.) — os campos web-only do Button
 * (`className`, `type`) não existem em RN. `isShow` controla a
 * visibilidade; `onClick` é chamado e, em seguida, o diálogo é fechado
 * (mesmo comportamento do `onClose`).
 */
export interface DialogsButtonConfig extends ButtonProps {
  /** Renderiza o botão somente quando `true`. */
  isShow?: boolean;
}

/** Par de botões de ação: `left` e `right` da barra de ações. */
export interface DialogsButtons {
  left?: DialogsButtonConfig;
  right?: DialogsButtonConfig;
}

export interface DialogsProps {
  /** Conteúdo do corpo do diálogo (texto, listas, formulários etc.). */
  children?: React.ReactNode;
  /** Título do diálogo; quando definido, vira `accessibilityRole="header"`. */
  title?: React.ReactNode;
  /** Ícone de destaque no cabeçalho. Padrão: ícone de fechar. */
  icon?: React.ReactNode;
  /** Botões de ação (`left` e `right`). Omita para não renderizar a barra. */
  buttons?: DialogsButtons;
  /**
   * Posição dos botões de ação na variante `basic`:
   * - `"column"` (padrão): empilhados, um em cima do outro,
   *   com largura total e raio de pílula (padrão M3).
   * - `"row"`: lado a lado, alinhados conforme `buttonsActionsPosition`.
   * Na variante `fullscreen` as ações são sempre em linha.
   */
  buttonsActionsDirection?: "column" | "row";
  /**
   * Posição horizontal dos botões de ação quando `buttonsActionsDirection`
   * é `"row"`:
   * - `"between"` (padrão): um botão em cada ponta (equivale a
   *   `space-between`).
   * - `"end"`: os botões juntos, lado a lado na ponta final
   *   (equivale a `flex-end`; padrão M3).
   */
  buttonsActionsPosition?: "between" | "end";
  /** controla a abertura do diálogo. */
  open?: boolean;
  /** chamado ao fechar (voltar do Android, clique no scrim, botão de fechar ou ações). */
  onClose?: () => void;
  /** Variante do diálogo. Padrão: `basic`. */
  variant?: DialogsVariant;
  /** Largura máxima da variante `basic`. Padrão: `medium`. */
  size?: DialogsSize;
  /**
   * Quando `true`, o toque no scrim (área escura ao redor) fecha o
   * diálogo. Padrão: `true`.
   */
  closeOnScrimClick?: boolean;
  /**
   * Quando `true`, o botão "voltar" do Android fecha o diálogo
   * (equivalente nativo da tecla `Escape` do web).
   * Padrão: `true`.
   */
  closeOnEscape?: boolean;
}

/** Largura máxima da caixa por tamanho (px) — mesma escala do CSS web. */
const SIZE_MAX_WIDTH: Record<DialogsSize, number> = {
  small: 280,
  medium: 400,
  large: 560,
};

// Fallbacks M3 (esquema "light") para uso fora de um ThemeProvider.
const FALLBACK = {
  primary: "#6750a4",
  onSurface: "#1d1b20",
  onSurfaceVariant: "#49454f",
  surfaceContainerHigh: "#ece6f0",
  shadow: "#000000",
};

const TITLE_TYPE = TYPE_SCALE["title-large"];

/**
 * Dialogs — diálogo modal seguindo o Material Design 3, espelhando o
 * componente web (`packages/react/src/components/Dialogs`).
 *
 * Renderizado com o `Modal` do React Native (scrim + fade); o botão
 * "voltar" do Android fecha o diálogo quando `closeOnEscape`.
 *
 * Variantes:
 * - `basic`: caixa centralizada (raio 28, largura máxima 280–560);
 * - `fullscreen`: tela cheia com cabeçalho e barra de ações fixos.
 *
 * @example
 * ```tsx
 * <Dialogs
 *   open={open}
 *   onClose={() => setOpen(false)}
 *   title="Descartar alterações?"
 *   buttons={{
 *     left: { isShow: true, label: "Cancelar", variant: "text" },
 *     right: { isShow: true, label: "Descartar", variant: "filled" },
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

  // Ações em linha apenas quando pedido (basic); fullscreen é sempre linha.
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

  // Clique nos botões de ação: executa o callback do Button e fecha o diálogo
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
        // Empilhado (padrão M3 no basic): raio de pílula — `style` é
        // aplicado depois do estilo base do Button, sobrescrevendo o raio
        // de `padding` (mesma cascata do CSS `.actionsStacked .actionButton`).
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
      {/* Scrim: toque na área escura fecha quando `closeOnScrimClick`; a
          caixa do diálogo é envolvida por um toque sem efeito, absorvendo
          os toques no conteúdo (tocar no corpo não fecha o diálogo). */}
      <Pressable
        style={[styles.scrim, !isFullscreen && { padding: 24 }]}
        onPress={closeOnScrimClick ? handleRequestClose : undefined}
      >
        <TouchableWithoutFeedback
          // No-op que garante absorção mesmo sem `closeOnScrimClick`.
          onPress={() => {}}
        >
          <RNView
            style={[
              styles.dialog,
              isFullscreen
                ? [
                    styles.dialogFullscreen,
                    // Respiro para o notch/status bar (sem SafeArea external).
                    { paddingTop: StatusBar.currentHeight ?? 48 },
                  ]
                : [styles.dialogBasic, elevation],
              { maxWidth: isFullscreen ? SIZE_MAX_WIDTH.large : SIZE_MAX_WIDTH[size] },
              { backgroundColor: surface },
            ]}
          >
            {/* Ordem do DOM: título primeiro (leitura/ordem de tabulação),
                botão de fechar por último, à direita (padrão M3). */}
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
                accessibilityLabel="Fechar diálogo"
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