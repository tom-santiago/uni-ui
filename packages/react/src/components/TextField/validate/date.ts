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
