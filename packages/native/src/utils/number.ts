/**
 * Utilidade numérica para o TextField (port do web
 * `packages/react/src/components/TextField/utils/number.ts`).
 *
 * Diferença em relação ao web: recebe `text: string` em vez de
 * `React.ChangeEvent<HTMLInputElement>` — mantém apenas dígitos.
 */

export interface ChangeNumber {
  /** Texto cru digitado no input. */
  text: string;
  setValue: (next: string) => void;
}

export const handleChangeNumber = ({
  text,
  setValue,
}: ChangeNumber): string => {
  const number = text.replace(/\D/g, "");

  setValue(number);

  return number;
};