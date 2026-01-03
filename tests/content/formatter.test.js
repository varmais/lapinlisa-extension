import { test, expect } from '@jest/globals';
import { preserveFormat, preserveUnits, convertToWritten, convertWrittenNumber, formatNumber } from '../../content/formatter.js';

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

test('convertToWritten converts 5 to five', () => {
  expect(convertToWritten(5, 'en')).toBe('five');
});

test('convertToWritten converts 42 to forty-two', () => {
  expect(convertToWritten(42, 'en')).toBe('forty-two');
});

test('convertToWritten converts 3 to kolme', () => {
  expect(convertToWritten(3, 'fi')).toBe('kolme');
});

test('convertToWritten converts 15 to viisitoista', () => {
  expect(convertToWritten(15, 'fi')).toBe('viisitoista');
});

test('convertToWritten handles edge case 0', () => {
  expect(convertToWritten(0, 'en')).toBe('zero');
});

test('convertToWritten handles edge case 100', () => {
  expect(convertToWritten(100, 'en')).toBe('hundred');
});

test('convertWrittenNumber converts three to seventeen', () => {
  expect(convertWrittenNumber('three', 17, 'en')).toBe('seventeen');
});

test('convertWrittenNumber converts kolme to seitsemäntoista', () => {
  expect(convertWrittenNumber('kolme', 17, 'fi')).toBe('seitsemäntoista');
});

test('formatNumber formats numeric number with units', () => {
  const detectedNumber = {
    isWritten: false,
    originalText: '50 km/h',
    language: 'en'
  };
  const result = formatNumber(detectedNumber, 148);
  expect(result).toBe('148 km/h');
});

test('formatNumber formats written number', () => {
  const detectedNumber = {
    isWritten: true,
    originalText: 'three',
    language: 'en'
  };
  const result = formatNumber(detectedNumber, 17);
  expect(result).toBe('seventeen');
});

test('formatNumber formats numeric number with currency', () => {
  const detectedNumber = {
    isWritten: false,
    originalText: '€50',
    language: 'en'
  };
  const result = formatNumber(detectedNumber, 127);
  expect(result).toBe('€127');
});

test('preserveUnits handles currency after number', () => {
  expect(preserveUnits('50€', 127)).toBe('127€');
});

test('preserveUnits handles currency with space', () => {
  expect(preserveUnits('50 €', 127)).toBe('127 €');
});

test('preserveFormat handles numbers without decimals correctly', () => {
  expect(preserveFormat('100', 250)).toBe('250');
});

