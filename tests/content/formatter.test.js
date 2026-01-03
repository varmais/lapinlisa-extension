const { preserveFormat } = require('../../content/formatter.js');

test('preserveFormat preserves comma thousand separator', () => {
  expect(preserveFormat('1,000', 3247)).toBe('3,247');
});

test('preserveFormat preserves decimal places', () => {
  expect(preserveFormat('12.99', 25.50)).toBe('25.50');
});

test('preserveFormat handles no formatting', () => {
  expect(preserveFormat('50', 148)).toBe('148');
});

test('preserveFormat preserves space thousand separator', () => {
  expect(preserveFormat('1 000', 3247)).toBe('3 247');
});

