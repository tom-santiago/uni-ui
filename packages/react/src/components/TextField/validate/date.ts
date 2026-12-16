import type { DateFormat } from "../index";

export interface ValidateDate {
  date: string;
  format?: DateFormat;
  acceptPastDates?: boolean;
  acceptFutureDates?: boolean;
}

export const isValidDate = ({
  date,
  format = "DD/MM/YYYY",
  acceptPastDates = true,
  acceptFutureDates = true,
}: ValidateDate): boolean => {
  // Identifies the separator
  const separator = format.match(/[^DMY]/)?.[0] ?? "/";

  // Splits the format and the date into segments
  const formatParts = format.split(/[^DMY]+/);
  const dateParts = date.split(separator);

  // Checks the number of segments
  if (dateParts.length !== formatParts.length) {
    return false;
  }

  // Checks that every segment has the correct length
  for (let i = 0; i < formatParts.length; i++) {
    if (
      dateParts[i].length !== formatParts[i].length ||
      !/^\d+$/.test(dateParts[i])
    ) {
      return false;
    }
  }

  // Organizes the values according to the format
  const dateValues: Record<string, number> = {};

  formatParts.forEach((part, index) => {
    dateValues[part] = Number(dateParts[index]);
  });

  const day = dateValues["DD"];
  const month = dateValues["MM"];
  const year = dateValues["YYYY"];

  // Validates the basic limits
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  // Checks leap years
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

  // Checks that the day exists in the month
  if (day > daysInMonth[month - 1]) {
    return false;
  }

  // Converts the given date into a Date object
  const inputDate = new Date(year, month - 1, day);

  // Strips the time part to compare dates only
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  inputDate.setHours(0, 0, 0, 0);

  // Checks whether past dates are accepted
  if (!acceptPastDates && inputDate < today) {
    return false;
  }

  // Checks whether future dates are accepted
  if (!acceptFutureDates && inputDate > today) {
    return false;
  }

  return true;
};
