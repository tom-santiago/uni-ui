/**
 * Utilidade de senha para o TextField (port do web
 * `packages/react/src/components/TextField/utils/password.ts`).
 *
 * Diferença em relação ao web: recebe `text: string` em vez de
 * `React.ChangeEvent<HTMLInputElement>` — senha não tem máscara: valor
 * direto (a proteção visual é o `secureTextEntry` do RN TextInput).
 */

export interface ChangePassword {
  /** Texto cru digitado no input. */
  text: string;
  setValue: (next: string) => void;
}

export const handleChangePassword = ({
  text,
  setValue,
}: ChangePassword): string => {
  setValue(text);
  return text;
};