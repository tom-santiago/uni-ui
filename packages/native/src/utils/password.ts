/**
 * Password utility for TextField (port of web
 * `packages/react/src/components/TextField/utils/password.ts`).
 *
 * Difference vs web: receives `text: string` instead of
 * `React.ChangeEvent<HTMLInputElement>` — password has no mask: direct
 * value (visual protection is RN TextInput's `secureTextEntry`).
 */

export interface ChangePassword {
  /** Raw text typed in the input. */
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