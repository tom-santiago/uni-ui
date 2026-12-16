/**
 * Numeric utility for TextField (port of web
 * `packages/react/src/components/TextField/utils/number.ts`).
 *
 * Difference vs web: receives `text: string` instead of
 * `React.ChangeEvent<HTMLInputElement>` — keeps digits only.
 */

export interface ChangeNumber {
  /** Raw text typed in the input. */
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