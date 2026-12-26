import type { CardNetwork } from '../types/store';

export function detectCardNetwork(digits: string): CardNetwork {
  if (!digits) return null;
  if (/^4/.test(digits)) return 'Visa';
  if (/^3[47]/.test(digits)) return 'Amex';
  if (
    /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)
  ) {
    return 'Mastercard';
  }
  if (/^(60|6521|6522|81|82|508)/.test(digits)) return 'RuPay';
  return null;
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  const network = detectCardNetwork(digits);
  if (network === 'Amex') {
    const p1 = digits.slice(0, 4);
    const p2 = digits.slice(4, 10);
    const p3 = digits.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function validateCardNumber(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  const network = detectCardNetwork(digits);
  const requiredLength = network === 'Amex' ? 15 : 16;
  if (!digits) return 'Enter your card number.';
  if (digits.length !== requiredLength) {
    return `Enter a valid ${requiredLength}-digit card number.`;
  }
  return null;
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

export function validateCardExpiry(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 4) {
    return 'Enter expiry as MM / YY.';
  }
  const month = Number(digits.slice(0, 2));
  const year = 2000 + Number(digits.slice(2, 4));
  if (month < 1 || month > 12) {
    return 'Enter a valid month (01–12).';
  }
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'This card has expired.';
  }
  return null;
}

export function validateCvv(raw: string, network: CardNetwork): string | null {
  const digits = raw.replace(/\D/g, '');
  const expected = network === 'Amex' ? 4 : 3;
  if (!digits) return 'Enter the security code.';
  if (digits.length < 3 || digits.length > 4) {
    return `Enter a valid ${expected}-digit CVV.`;
  }
  if (network === 'Amex' && digits.length !== 4) {
    return 'American Express requires a 4-digit security code.';
  }
  return null;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function validateUpiId(upiId: string): boolean {
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/.test(upiId.trim());
}

export function getPromoDiscountRate(code: string): number {
  return code.trim().toUpperCase() === 'KAYA10' ? 0.1 : 0;
}
