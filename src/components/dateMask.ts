import { parseDate } from '../interest/calculate';

export function dateFieldError(value: string, options?: { notAfterToday?: boolean }): string | null {
  if (!value) {
    return null;
  }
  if (/^\d{2}/.test(value)) {
    const day = Number(value.slice(0, 2));
    if (day < 1 || day > 31) {
      return 'Enter a valid date.';
    }
  }
  const monthMatch = /^(\d{2})\/(\d{2})/.exec(value);
  if (monthMatch !== null) {
    const month = Number(monthMatch[2]);
    if (month < 1 || month > 12) {
      return 'Enter a valid date.';
    }
  }
  const yearMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (yearMatch === null) {
    return null;
  }
  const year = Number(yearMatch[3]);
  if (year < 1970 || year > 2100) {
    return 'Enter a date from 1970 to 2100.';
  }
  if (parseDate(value) === null) {
    return 'Enter a valid date.';
  }
  if (options?.notAfterToday && isAfterToday(value)) {
    return 'From date cannot be after today.';
  }
  return null;
}

function isAfterToday(value: string): boolean {
  const parsed = parseDate(value);
  if (parsed === null) {
    return false;
  }
  const now = new Date();
  return parsed > Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

export function maskDate(next: string, previous: string): string {
  const digits = next.replace(/\D/g, '').slice(0, 8);
  const previousDigits = previous.replace(/\D/g, '');
  const removedSlash = digits === previousDigits && next.length < previous.length;
  const backspace = previousDigits.startsWith(digits) && digits.length < previousDigits.length;
  const holdSlash = removedSlash || backspace;
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);

  if (digits.length <= 2) {
    return !holdSlash && digits.length === 2 ? `${day}/` : day;
  }
  if (digits.length <= 4) {
    return !holdSlash && digits.length === 4 ? `${day}/${month}/` : `${day}/${month}`;
  }
  return `${day}/${month}/${year}`;
}
