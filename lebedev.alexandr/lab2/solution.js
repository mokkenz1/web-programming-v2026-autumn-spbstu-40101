export function formatPhoneNumber(phoneStr) {
  let digits = phoneStr.replace(/\D/g, '');

  if (digits.length === 11 && /^[78]/.test(digits)) {
    digits = digits.slice(1);
  }

  if (digits.length !== 10) {
    throw new Error('Номер должен содержать 10 цифр');
  }

  return digits.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/, '+7 ($1) $2-$3-$4');
}
