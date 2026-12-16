/**
 * Email utility for TextField (port of web
 * `packages/react/src/components/TextField/utils/email.ts`).
 *
 * Difference vs web: receives `text: string` (the raw input value) instead
 * of `React.ChangeEvent<HTMLInputElement>` — the logic is the same (email
 * has no mask: direct value).
 */

export interface ChangeEmail {
  /** Raw text typed in the input. */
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