/**
 * Pure format validators (port of web
 * `packages/react/src/components/TextField/validate/`) — identical logic,
 * no DOM dependency. The date validator (`isValidDate`) lives in
 * `./date` alongside the mask.
 */

/** Validates an email by the simple `something@something.something` rule. */
export const isValidEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return regex.test(email);
};

/**
 * Validates a Brazilian phone number: area code + 9 digits (11 digits in
 * total, ignoring the mask).
 */
export const isValidPhone = (phone: string): boolean => {
  // Strip everything that is not a digit
  const numbers = phone.replace(/\D/g, "");

  // Brazilian phone: area code + 9 digits
  const regex = /^\d{11}$/;

  return regex.test(numbers);
};