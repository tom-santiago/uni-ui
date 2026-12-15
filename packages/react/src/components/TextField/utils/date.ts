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
  // Remove tudo que não for número
  const numbers = event.target.value.replace(/\D/g, "").slice(0, 8);

  // Identifica o separador do formato
  const separator = format.match(/[^DMY]/)?.[0] ?? "/";

  // Identifica os segmentos do formato
  const segments = format.split(/[^DMY]+/);

  let formattedValue = "";
  let position = 0;

  segments.forEach((segment) => {
    if (position >= numbers.length) return;

    const segmentLength = segment.length;
    const part = numbers.slice(position, position + segmentLength);

    formattedValue += part;
    position += part.length;

    // Adiciona o separador quando houver mais números
    if (part.length === segmentLength && position < numbers.length) {
      formattedValue += separator;
    }
  });

  setValue(formattedValue);
  return formattedValue;
};
