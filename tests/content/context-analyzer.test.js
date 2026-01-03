import { test, expect } from '@jest/globals';
import { findKeywords, classifyMagnitude, analyzeContext } from '../../content/context-analyzer.js';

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

test('analyzeContext returns speed type for speed context', () => {
  const detectedNumber = {
    value: 50,
    context: { fullText: 'Speed 50 km/h' },
    position: { startIndex: 6, endIndex: 8 }
  };
  const result = analyzeContext(detectedNumber);
  expect(result.type).toBe('speed');
  expect(result.confidence).toBeGreaterThan(0);
  expect(result.magnitude).toBe('medium');
});

test('analyzeContext returns age type for age context', () => {
  const detectedNumber = {
    value: 30,
    context: { fullText: 'Age 30 years old' },
    position: { startIndex: 4, endIndex: 6 }
  };
  const result = analyzeContext(detectedNumber);
  expect(result.type).toBe('age');
  expect(result.magnitude).toBe('medium');
});

test('analyzeContext returns general type when no keywords', () => {
  const detectedNumber = {
    value: 10,
    context: { fullText: 'Just 10 here' },
    position: { startIndex: 5, endIndex: 7 }
  };
  const result = analyzeContext(detectedNumber);
  expect(result.type).toBe('general');
});

test('analyzeContext infers speed context from driving word', () => {
  const detectedNumber = {
    value: 50,
    context: { fullText: 'Car driving 50 fast' },
    position: { startIndex: 13, endIndex: 15 }
  };
  const result = analyzeContext(detectedNumber);
  expect(result.type).toBe('speed');
  expect(result.confidence).toBeLessThan(0.8); // Lower confidence for inferred context
});

test('analyzeContext infers price context from costs word', () => {
  const detectedNumber = {
    value: 100,
    context: { fullText: 'It costs 100 dollars' },
    position: { startIndex: 9, endIndex: 12 }
  };
  const result = analyzeContext(detectedNumber);
  expect(result.type).toBe('price');
});

test('findKeywords finds multi-word keyword years old', () => {
  const match = { startIndex: 4, endIndex: 6 };
  const result = findKeywords('Age 30 years old', match);
  expect(result.length).toBeGreaterThan(0);
  expect(result.some(k => k.type === 'age' && k.text === 'years old')).toBe(true);
});

test('analyzeContext returns correct keywords array', () => {
  const detectedNumber = {
    value: 50,
    context: { fullText: 'Speed 50 km/h' },
    position: { startIndex: 6, endIndex: 8 }
  };
  const result = analyzeContext(detectedNumber);
  expect(result.keywords).toBeInstanceOf(Array);
  expect(result.keywords.length).toBeGreaterThan(0);
  expect(result.keywords).toContain('km/h');
});

test('analyzeContext confidence is between 0 and 1', () => {
  const detectedNumber = {
    value: 50,
    context: { fullText: 'Speed 50 km/h' },
    position: { startIndex: 6, endIndex: 8 }
  };
  const result = analyzeContext(detectedNumber);
  expect(result.confidence).toBeGreaterThanOrEqual(0);
  expect(result.confidence).toBeLessThanOrEqual(1);
});

