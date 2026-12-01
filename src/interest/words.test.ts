import { loanAmountWords } from './words';

test('should write ten thousand rupees when the amount is 10000', () => {
  expect(loanAmountWords('10000')).toBe('Rupees Ten Thousand Only');
});

test('should use lakh and thousand when the amount crosses those groups', () => {
  expect(loanAmountWords('115000')).toBe('Rupees One Lakh Fifteen Thousand Only');
});

test('should return nothing when the amount is empty or not a number', () => {
  expect(loanAmountWords('')).toBeNull();
  expect(loanAmountWords('0')).toBeNull();
  expect(loanAmountWords('abc')).toBeNull();
});
