/**
 * Camadas de empilhamento (z-index) da lib — fonte única de verdade.
 *
 * Valores escolhidos para que overlays sempre se resolvam na ordem:
 * drawer do Header < modais (Dialogs/TimePicker/DatePicker) <
 * Loading (feedback global) e o indicador de scroll no topo de tudo.
 *
 * Obs.: os CSS Modules não conseguem importar estes números em tempo
 * de compilação; os valores ficam replicados nos `.module.css`
 * correspondentes (ver comentários `z-index (tokens)` em cada um).
 * Mudou aqui, mudou lá.
 */

/** Barra sticky do Header (fica acima do conteúdo da página). */
export const Z_HEADER_BAR = 100;

/** Overlay escuro atrás do drawer mobile do Header. */
export const Z_DRAWER_OVERLAY = 200;

/** Drawer mobile do Header (acima do próprio overlay). */
export const Z_DRAWER = 300;

/** Modais: Dialogs, TimePicker, DatePicker (scrim + caixa). */
export const Z_MODAL = 1000;

/**
 * Loading em modo overlay: cobre a página inteira, logo acima dos
 * modais (feedback global vence qualquer overlay).
 */
export const Z_LOADING_OVERLAY = 9999;

/**
 * Indicador de hint de scroll: notificação passageira, no topo de
 * todas as camadas.
 */
export const Z_SCROLL_HINT = 9000;