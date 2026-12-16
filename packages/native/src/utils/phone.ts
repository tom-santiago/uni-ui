/**
 * Phone utility for TextField (port of web
 * `packages/react/src/components/TextField/utils/phone.ts`).
 *
 * Difference vs web: receives `text: string` instead of
 * `React.ChangeEvent<HTMLInputElement>` — the mask is the same
 * (ported unchanged).
 */

export interface ChangePhone {
  /** Raw text typed in the input. */
  text: string;
  setValue: (next: string) => void;
  isCodeCountry?: boolean;
}

export const handleChangePhone = ({
  text,
  setValue,
  isCodeCountry = false,
}: ChangePhone): string => {
  let numbers = text.replace(/\D/g, "");

  let countryCode = "";

  if (isCodeCountry) {
    // Treat the first two digits as the country code (55)
    countryCode = numbers.slice(0, 2);
    numbers = numbers.slice(2);
  }

  // Limit the national phone number to 11 digits
  let phone = numbers.slice(0, 11);

  // Apply the phone mask
  if (phone.length > 10) {
    phone = phone.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3");
  } else if (phone.length > 6) {
    phone = phone.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, "($1) $2-$3");
  } else if (phone.length > 2) {
    phone = phone.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
  } else if (phone.length > 0) {
    phone = phone.replace(/^(\d{0,2})/, "($1");
  }

  const formattedValue = isCodeCountry
    ? `+${countryCode}${phone ? ` ${phone}` : ""}`
    : phone;

  setValue(formattedValue);
  return formattedValue;
};