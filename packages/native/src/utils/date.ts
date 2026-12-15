/**
 * Utilidades de data para o TextField (port do web
 * `packages/react/src/components/TextField/utils/date.ts` +
 * `validate/date.ts`).
 *
 * Diferença em relação ao web: as funções recebem `text: string` (o valor
 * cru do input) em vez de `React.ChangeEvent<HTMLInputElement>` — em React
 * Native não há evento sintético de input HTML, e a lógica de máscara é a
 * mesma (portada sem alteração).
 */

/** Formatos de data suportados pela máscara e pela validação. */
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
  /** Texto cru digitado no input (sem formatação). */
  text: string;
  setValue: (next: string) => void;
  format?: DateFormat;
}

/**
 * Aplica a máscara de data conforme o formato selecionado: mantém apenas
 * dígitos e insere o separador do formato entre os segmentos.
 */
export const handleChangeDate = ({
  text,
  setValue,
  format = "DD/MM/YYYY",
}: ChangeDate): string => {
  // Remove tudo que não for número
  const numbers = text.replace(/\D/g, "").slice(0, 8);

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

export interface ValidateDate {
  date: string;
  format?: DateFormat;
  acceptPastDates?: boolean;
  acceptFutureDates?: boolean;
}

/**
 * Valida uma data formatada segundo o formato informado (segmentos
 * numéricos no tamanho certo, dia válido no mês, ano bissexto e — opcional
 * — limites de datas passadas/futuras).
 */
export const isValidDate = ({
  date,
  format = "DD/MM/YYYY",
  acceptPastDates = true,
  acceptFutureDates = true,
}: ValidateDate): boolean => {
  // Identifica o separador
  const separator = format.match(/[^DMY]/)?.[0] ?? "/";

  // Divide o formato e a data em segmentos
  const formatParts = format.split(/[^DMY]+/);
  const dateParts = date.split(separator);

  // Verifica a quantidade de segmentos
  if (dateParts.length !== formatParts.length) {
    return false;
  }

  // Verifica se todos os segmentos possuem o tamanho correto
  for (let i = 0; i < formatParts.length; i++) {
    if (
      dateParts[i].length !== formatParts[i].length ||
      !/^\d+$/.test(dateParts[i])
    ) {
      return false;
    }
  }

  // Organiza os valores conforme o formato
  const dateValues: Record<string, number> = {};

  formatParts.forEach((part, index) => {
    dateValues[part] = Number(dateParts[index]);
  });

  const day = dateValues["DD"];
  const month = dateValues["MM"];
  const year = dateValues["YYYY"];

  // Valida os limites básicos
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  // Verifica anos bissextos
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

  // Verifica se o dia existe no mês
  if (day > daysInMonth[month - 1]) {
    return false;
  }

  // Converte a data informada em um objeto Date
  const inputDate = new Date(year, month - 1, day);

  // Remove a parte de horário para comparar apenas as datas
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  inputDate.setHours(0, 0, 0, 0);

  // Verifica se aceita datas passadas
  if (!acceptPastDates && inputDate < today) {
    return false;
  }

  // Verifica se aceita datas futuras
  if (!acceptFutureDates && inputDate > today) {
    return false;
  }

  return true;
};