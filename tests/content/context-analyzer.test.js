const { findKeywords, classifyMagnitude } = require('../../content/context-analyzer.js');

test('findKeywords finds speed keyword', () => {
  const match = { startIndex: 20, endIndex: 22 };
  const result = findKeywords('Car was driving 50 km/h', match);
  expect(result.length).toBeGreaterThan(0);
  expect(result.some(k => k.type === 'speed')).toBe(true);
});

test('findKeywords finds price keyword', () => {
  const match = { startIndex: 10, endIndex: 12 };
  const result = findKeywords('Price is €50', match);
  expect(result.length).toBeGreaterThan(0);
  expect(result.some(k => k.type === 'price')).toBe(true);
});

test('findKeywords returns empty array when no keywords', () => {
  const match = { startIndex: 18, endIndex: 20 };
  const result = findKeywords('No keywords here 50', match);
  expect(result).toHaveLength(0);
});

test('classifyMagnitude returns small for 5', () => {
  expect(classifyMagnitude(5)).toBe('small');
});

test('classifyMagnitude returns medium for 50', () => {
  expect(classifyMagnitude(50)).toBe('medium');
});

test('classifyMagnitude returns large for 500', () => {
  expect(classifyMagnitude(500)).toBe('large');
});

test('classifyMagnitude returns small for 0', () => {
  expect(classifyMagnitude(0)).toBe('small');
});

test('classifyMagnitude returns medium for 100', () => {
  expect(classifyMagnitude(100)).toBe('medium');
});

test('classifyMagnitude returns large for 101', () => {
  expect(classifyMagnitude(101)).toBe('large');
});

