const { preserveFormat, preserveUnits } = require('../../content/formatter.js');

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

test('preserveUnits preserves speed units', () => {
  expect(preserveUnits('50 km/h', 148)).toBe('148 km/h');
});

test('preserveUnits preserves currency symbols', () => {
  expect(preserveUnits('€50', 127)).toBe('€127');
});

test('preserveUnits preserves currency with word', () => {
  expect(preserveUnits('12.99 euros', 25.50)).toBe('25.50 euros');
});

test('preserveUnits preserves time units', () => {
  expect(preserveUnits('30 years old', 65)).toBe('65 years old');
});

