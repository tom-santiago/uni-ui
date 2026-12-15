/**
 * Validadores de formato puros (port do web
 * `packages/react/src/components/TextField/validate/`) — lógica idêntica,
 * sem dependência de DOM. O validador de data (`isValidDate`) vive em
 * `./date` junto da máscara.
 */

/** Valida um e-mail pela regra simples `algo@algo.algo`. */
export const isValidEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return regex.test(email);
};

/**
 * Valida telefone brasileiro: DDD + 9 dígitos (11 números no total,
 * ignorando máscara).
 */
export const isValidPhone = (phone: string): boolean => {
  // Remove tudo que não for número
  const numbers = phone.replace(/\D/g, "");

  // Telefone brasileiro: DDD + 9 dígitos
  const regex = /^\d{11}$/;

  return regex.test(numbers);
};