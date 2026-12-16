/**
 * Text utility for TextField (port of web
 * `packages/react/src/components/TextField/utils/text.ts`).
 *
 * Difference vs web: receives `text: string` instead of
 * `React.ChangeEvent<HTMLInputElement>` — the logic is the same (removes
 * characters outside a–z/A–Z and, optionally, spaces).
 */

export interface ChangeText {
  /** Raw text typed in the input. */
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