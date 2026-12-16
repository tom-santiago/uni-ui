/**
 * Date utilities for TextField (port of web
 * `packages/react/src/components/TextField/utils/date.ts` +
 * `validate/date.ts`).
 *
 * Difference vs web: the functions receive `text: string` (the raw input
 * value) instead of `React.ChangeEvent<HTMLInputElement>` — React Native
 * has no HTML synthetic input event, and the mask logic is the same
 * (ported unchanged).
 */

/** Date formats supported by the mask and the validation. */
export type DateFormat =
  | "DD/MM/YYYY"
  | "MM/DD/YYYY"
  | "YYYY/MM/DD"
  | "DD-MM-YYYY"
  | "MM-DD-YYYY"
  | "YYYY-MM-DD"
  | "DD.MM.YYYY"
  | "MM.DD.YYYY"
  | "YYYY.MM.DD";

export interface ChangeDate {
  /** Raw text typed in the input (unformatted). */
  text: string;
  setValue: (next: string) => void;
  format?: DateFormat;
}

/**
 * Applies the date mask for the selected format: keeps only digits and
 * inserts the format's separator between segments.
 */
export const handleChangeDate = ({
  text,
  setValue,
  format = "DD/MM/YYYY",
}: ChangeDate): string => {
  // Strip everything that is not a digit
  const numbers = text.replace(/\D/g, "").slice(0, 8);

  // Identify the format separator
  const separator = format.match(/[^DMY]/)?.[0] ?? "/";

  // Identify the format segments
  const segments = format.split(/[^DMY]+/);

  let formattedValue = "";
  let position = 0;

  segments.forEach((segment) => {
    if (position >= numbers.length) return;

    const segmentLength = segment.length;
    const part = numbers.slice(position, position + segmentLength);

    formattedValue += part;
    position += part.length;

    // Add the separator when more digits remain
    if (part.length === segmentLength && position < numbers.length) {
      formattedValue += separator;
    }
  });

  setValue(formattedValue);
  return formattedValue;
};

export interface ValidateDate {
  date: string;
  format?: DateFormat;
  acceptPastDates?: boolean;
  acceptFutureDates?: boolean;
}

/**
 * Validates a formatted date against the given format (numeric segments of
 * the right length, valid day for the month, leap year, and — optionally —
 * past/future date bounds).
 */
export const isValidDate = ({
  date,
  format = "DD/MM/YYYY",
  acceptPastDates = true,
  acceptFutureDates = true,
}: ValidateDate): boolean => {
  // Identify the separator
  const separator = format.match(/[^DMY]/)?.[0] ?? "/";

  // Split the format and the date into segments
  const formatParts = format.split(/[^DMY]+/);
  const dateParts = date.split(separator);

  // Check the number of segments
  if (dateParts.length !== formatParts.length) {
    return false;
  }

  // Check that every segment has the correct length
  for (let i = 0; i < formatParts.length; i++) {
    if (
      dateParts[i].length !== formatParts[i].length ||
      !/^\d+$/.test(dateParts[i])
    ) {
      return false;
    }
  }

  // Map the values according to the format
  const dateValues: Record<string, number> = {};

  formatParts.forEach((part, index) => {
    dateValues[part] = Number(dateParts[index]);
  });

  const day = dateValues["DD"];
  const month = dateValues["MM"];
  const year = dateValues["YYYY"];

  // Validate the basic bounds
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  // Check leap years
  const isLeapYear = year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);

  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  // Check that the day exists in the month
  if (day > daysInMonth[month - 1]) {
    return false;
  }

  // Convert the given date into a Date object
  const inputDate = new Date(year, month - 1, day);

  // Strip the time part to compare dates only
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  inputDate.setHours(0, 0, 0, 0);

  // Check whether past dates are accepted
  if (!acceptPastDates && inputDate < today) {
    return false;
  }

  // Check whether future dates are accepted
  if (!acceptFutureDates && inputDate > today) {
    return false;
  }

  return true;
};