/**
 * Scroll lock com contador de referência.
 *
 * O problema que este utilitário resolve: quando dois ou mais modais
 * (ex.: dois `TimePicker` com `variant="modal"`) abrem ao mesmo tempo,
 * cada um salva o valor "original" de `body.style.overflow` e o restaura
 * no cleanup. Como o segundo modal salva o valor já modificado pelo
 * primeiro (`"hidden"`), a ordem de cleanup pode deixar o body com
 * `overflow: hidden` mesmo depois de todos os modais fecharem — o scroll
 * da página para de funcionar até a recarga.
 *
 * A solução é um contador de referência compartilhado: cada modal que
 * abre incrementa o contador e só o primeiro a abrir aplica o lock; cada
 * modal que fecha decrementa e só o último a fechar libera o lock.
 * Assim, qualquer número de modais simultâneos funciona corretamente.
 */

let lockCount = 0;
let originalOverflow: string | null = null;

/**
 * Ativa o scroll lock do body. Deve ser chamado em pares com
 * `releaseScrollLock` (ex.: dentro de um `useEffect` e seu cleanup).
 */
export function lockScroll(): void {
  if (lockCount === 0) {
    originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;
}

/**
 * Libera o scroll lock do body. O lock só é removido quando o último
 * modal que o ativou é fechado.
 */
export function releaseScrollLock(): void {
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = originalOverflow ?? "";
    originalOverflow = null;
  }
}
