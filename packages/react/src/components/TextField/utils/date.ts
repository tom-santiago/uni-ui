import type { DateFormat } from "../index";

export interface ChangeDate {
  event: React.ChangeEvent<HTMLInputElement>;
  setValue: (next: string) => void;
  format?: DateFormat;
}

export const handleChangeDate = ({
  event,
  setValue,
  format = "DD/MM/YYYY",
}: ChangeDate): string => {
  // Strips everything that is not a digit
  const numbers = event.target.value.replace(/\D/g, "").slice(0, 8);

  // Identifies the format separator
  const separator = format.match(/[^DMY]/)?.[0] ?? "/";

  // Identifies the format segments
  const segments = format.split(/[^DMY]+/);

  let formattedValue = "";
  let position = 0;

  segments.forEach((segment) => {
    if (position >= numbers.length) return;

    const segmentLength = segment.length;
    const part = numbers.slice(position, position + segmentLength);

    formattedValue += part;
    position += part.length;

    // Appends the separator when there are more digits
    if (part.length === segmentLength && position < numbers.length) {
      formattedValue += separator;
    }
  });

  setValue(formattedValue);
  return formattedValue;
};
