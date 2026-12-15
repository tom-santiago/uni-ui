export const isValidPhone = (phone: string): boolean => {
  // Remove tudo que não for número
  const numbers = phone.replace(/\D/g, "");

  // Telefone brasileiro: DDD + 8 ou 9 dígitos
  const regex = /^\d{11}$/;

  return regex.test(numbers);
};
