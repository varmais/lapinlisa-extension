const { detectNumericNumbers } = require('../../content/number-detector.js');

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

