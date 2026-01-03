import { test, expect } from '@jest/globals';
import { detectNumericNumbers, detectWrittenNumbers, isExcludedContext, detectNumbers } from '../../content/number-detector.js';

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

test('isExcludedContext excludes year numbers', () => {
  const match = { value: 2024, startIndex: 9, endIndex: 13 };
  const result = isExcludedContext('Born in 2024', match);
  expect(result).toBe(true);
});

test('isExcludedContext excludes date format numbers', () => {
  const match = { value: 15, startIndex: 0, endIndex: 2 };
  const result = isExcludedContext('15/01/2024', match);
  expect(result).toBe(true);
});

test('isExcludedContext does not exclude regular numbers', () => {
  const match = { value: 50, startIndex: 12, endIndex: 14 };
  const result = isExcludedContext('Speed was 50 km/h', match);
  expect(result).toBe(false);
});

test('isExcludedContext excludes numbers near month names', () => {
  const match = { value: 15, startIndex: 8, endIndex: 10 };
  const result = isExcludedContext('January 15, 2024', match);
  expect(result).toBe(true);
});

test('isExcludedContext excludes time numbers', () => {
  const match = { value: 3, startIndex: 9, endIndex: 10 };
  const result = isExcludedContext('Time is 3:45 PM', match);
  expect(result).toBe(true);
});

test('isExcludedContext excludes 24-hour time numbers', () => {
  const match = { value: 14, startIndex: 12, endIndex: 14 };
  const result = isExcludedContext('Meeting at 14:30', match);
  expect(result).toBe(true);
});

test('isExcludedContext does not exclude regular numbers', () => {
  const match = { value: 50, startIndex: 0, endIndex: 2 };
  const result = isExcludedContext('50 items', match);
  expect(result).toBe(false);
});

test('isExcludedContext excludes numbers in URLs', () => {
  const match = { value: 123, startIndex: 28, endIndex: 31 };
  const result = isExcludedContext('Visit https://example.com/page123', match);
  expect(result).toBe(true);
});

test('isExcludedContext excludes ID numbers', () => {
  const match = { value: 12345, startIndex: 4, endIndex: 9 };
  const result = isExcludedContext('ID: 12345', match);
  expect(result).toBe(true);
});

test('isExcludedContext does not exclude regular price numbers', () => {
  const match = { value: 50, startIndex: 10, endIndex: 12 };
  const result = isExcludedContext('Price is 50', match);
  expect(result).toBe(false);
});

test('detectNumbers finds non-excluded numbers', () => {
  const result = detectNumbers('Car was driving 50 km/h');
  expect(result).toHaveLength(1);
  expect(result[0].value).toBe(50);
});

test('detectNumbers excludes year numbers', () => {
  const result = detectNumbers('Born in 2024');
  expect(result).toHaveLength(0);
});

test('detectNumbers finds written numbers', () => {
  const result = detectNumbers('She had three children');
  expect(result).toHaveLength(1);
  expect(result[0].value).toBe(3);
});

test('detectNumbers excludes time numbers', () => {
  const result = detectNumbers('Meeting at 3:45 PM');
  expect(result).toHaveLength(0);
});

test('isExcludedContext excludes phone numbers', () => {
  const match = { value: 123, startIndex: 10, endIndex: 13 };
  const result = isExcludedContext('Call me at 123-456-7890', match);
  expect(result).toBe(true);
});

test('isExcludedContext excludes numbers near phone words', () => {
  const match = { value: 123, startIndex: 12, endIndex: 15 };
  const result = isExcludedContext('My phone number is 123-456-7890', match);
  expect(result).toBe(true);
});

test('isExcludedContext does not exclude regular numbers near phone word at distance', () => {
  const match = { value: 50, startIndex: 0, endIndex: 2 };
  const result = isExcludedContext('50 items phone number later', match);
  expect(result).toBe(false);
});

test('detectNumbers extracts context before and after', () => {
  const result = detectNumbers('The car was driving 50 km/h on the highway');
  expect(result).toHaveLength(1);
  expect(result[0].context.before).toBeTruthy();
  expect(result[0].context.after).toBeTruthy();
  expect(result[0].context.fullText).toBe('The car was driving 50 km/h on the highway');
});

test('detectNumbers extracts up to 5 words before number', () => {
  const result = detectNumbers('One two three four five six seven 50 km/h');
  expect(result).toHaveLength(1);
  const beforeWords = result[0].context.before.split(/\s+/);
  expect(beforeWords.length).toBeLessThanOrEqual(5);
});

test('detectNumbers extracts up to 5 words after number', () => {
  const result = detectNumbers('Speed 50 one two three four five six seven');
  expect(result).toHaveLength(1);
  const afterWords = result[0].context.after.split(/\s+/);
  expect(afterWords.length).toBeLessThanOrEqual(5);
});

test('detectNumbers excludes phone numbers', () => {
  const result = detectNumbers('Call me at 123-456-7890');
  expect(result).toHaveLength(0);
});

