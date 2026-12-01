import { whatsappLink } from './whatsapp';

test('should build a WhatsApp link that keeps the calculation text', () => {
  expect(whatsappLink('Loan ₹10,000')).toBe('https://wa.me/?text=Loan%20%E2%82%B910%2C000');
});
