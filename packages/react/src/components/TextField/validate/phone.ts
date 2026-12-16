export const isValidPhone = (phone: string): boolean => {
  // Strips everything that is not a digit
  const numbers = phone.replace(/\D/g, "");

  // Brazilian phone: area code + 8 or 9 digits
  const regex = /^\d{11}$/;

  return regex.test(numbers);
};
