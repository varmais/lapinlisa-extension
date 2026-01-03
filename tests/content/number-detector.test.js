const { detectNumericNumbers, detectWrittenNumbers } = require('../../content/number-detector.js');

test('detectNumericNumbers finds number in text', () => {
  const result = detectNumericNumbers('The car was driving 50 km/h');
  expect(result).toHaveLength(1);
  expect(result[0].value).toBe(50);
  expect(result[0].originalText).toBe('50');
});

test('detectNumericNumbers finds decimal number', () => {
  const result = detectNumericNumbers('Price is 12.99 euros');
  expect(result).toHaveLength(1);
  expect(result[0].value).toBe(12.99);
  expect(result[0].originalText).toBe('12.99');
});

test('detectNumericNumbers returns empty array when no numbers', () => {
  const result = detectNumericNumbers('No numbers here');
  expect(result).toHaveLength(0);
});

test('detectNumericNumbers finds multiple numbers', () => {
  const result = detectNumericNumbers('Multiple 5 numbers 10 here 3.14');
  expect(result).toHaveLength(3);
  expect(result[0].value).toBe(5);
  expect(result[1].value).toBe(10);
  expect(result[2].value).toBe(3.14);
});

test('detectWrittenNumbers finds English written number', () => {
  const result = detectWrittenNumbers('She had three children', 'en');
  expect(result).toHaveLength(1);
  expect(result[0].value).toBe(3);
  expect(result[0].originalText).toBe('three');
});

test('detectWrittenNumbers finds Finnish written number', () => {
  const result = detectWrittenNumbers('Nainen oli kolme lasta', 'fi');
  expect(result).toHaveLength(1);
  expect(result[0].value).toBe(3);
  expect(result[0].originalText).toBe('kolme');
});

test('detectWrittenNumbers does not match one in phone', () => {
  const result = detectWrittenNumbers('phone number', 'en');
  expect(result).toHaveLength(0);
});

test('detectWrittenNumbers handles case-insensitive matching', () => {
  const result = detectWrittenNumbers('She had THREE children', 'en');
  expect(result).toHaveLength(1);
  expect(result[0].value).toBe(3);
});

