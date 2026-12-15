/**
 * Utilidade de texto para o TextField (port do web
 * `packages/react/src/components/TextField/utils/text.ts`).
 *
 * Diferença em relação ao web: recebe `text: string` em vez de
 * `React.ChangeEvent<HTMLInputElement>` — a lógica é a mesma (remove
 * caracteres fora de a–z/A–Z e, opcionalmente, espaços).
 */

export interface ChangeText {
  /** Texto cru digitado no input. */
  text: string;
  setValue: (next: string) => void;
  isAllowSpaces?: boolean;
}

export const handleChangeText = ({
  text,
  setValue,
  isAllowSpaces = true,
}: ChangeText): string => {
  const regex = isAllowSpaces ? /[^a-zA-Z ]/g : /[^a-zA-Z]/g;

  const filtered = text.replace(regex, "");

  setValue(filtered);

  return filtered;
};