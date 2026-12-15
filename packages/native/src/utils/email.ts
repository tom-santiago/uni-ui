/**
 * Utilidade de e-mail para o TextField (port do web
 * `packages/react/src/components/TextField/utils/email.ts`).
 *
 * Diferença em relação ao web: recebe `text: string` (o valor cru do
 * input) em vez de `React.ChangeEvent<HTMLInputElement>` — a lógica é a
 * mesma (e-mail não tem máscara: valor direto).
 */

export interface ChangeEmail {
  /** Texto cru digitado no input. */
  text: string;
  setValue: (next: string) => void;
}

export const handleChangeEmail = ({
  text,
  setValue,
}: ChangeEmail): string => {
  setValue(text);
  return text;
};