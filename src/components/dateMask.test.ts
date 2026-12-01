import { dateFieldError, maskDate } from './dateMask';

test('should insert a slash after the day and the month', () => {
  expect(maskDate('1', '')).toBe('1');
  expect(maskDate('12', '1')).toBe('12/');
  expect(maskDate('12/1', '12/')).toBe('12/1');
  expect(maskDate('12/12', '12/1')).toBe('12/12/');
  expect(maskDate('12/12/2026', '12/12/')).toBe('12/12/2026');
});

test('should keep a pasted date in DD/MM/YYYY', () => {
  expect(maskDate('12012026', '')).toBe('12/01/2026');
});

test('should allow deleting the slash', () => {
  expect(maskDate('12', '12/')).toBe('12');
  expect(maskDate('12/01', '12/01/')).toBe('12/01');
});

test('should add the slash when a full date is replaced with a day', () => {
  expect(maskDate('12', '09/01/2026')).toBe('12/');
});

test('should reject a month above 12 while the date is being typed', () => {
  expect(dateFieldError('16/32')).toBe('Enter a valid date.');
  expect(dateFieldError('16/32/2322')).toBe('Enter a valid date.');
});

test('should reject a year outside 1970 to 2100', () => {
  expect(dateFieldError('16/12/2322')).toBe('Enter a date from 1970 to 2100.');
});

test('should accept a real date', () => {
  expect(dateFieldError('16/12/2026')).toBeNull();
  expect(dateFieldError('')).toBeNull();
});

test('should reject a from date after today', () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const day = String(tomorrow.getDate()).padStart(2, '0');
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const value = `${day}/${month}/${tomorrow.getFullYear()}`;
  expect(dateFieldError(value, { notAfterToday: true })).toBe('From date cannot be after today.');
});
