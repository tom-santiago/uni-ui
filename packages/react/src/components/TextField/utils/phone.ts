export interface ChangePhone {
  event: React.ChangeEvent<HTMLInputElement>;
  setValue: (next: string) => void;
  isCodeCountry?: boolean;
}

export const handleChangePhone = ({
  event,
  setValue,
  isCodeCountry = false,
}: ChangePhone): string => {
  let numbers = event.target.value.replace(/\D/g, "");

  let countryCode = "";

  if (isCodeCountry) {
    // Considera os dois primeiros dígitos como código do país (55)
    countryCode = numbers.slice(0, 2);
    numbers = numbers.slice(2);
  }

  // Limita o telefone nacional a 11 dígitos
  let phone = numbers.slice(0, 11);

  // Aplica a máscara do telefone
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
