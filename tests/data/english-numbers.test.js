import { test, expect } from '@jest/globals';
import { WRITTEN_TO_NUMERIC, NUMERIC_TO_WRITTEN } from '../../data/english-numbers.js';

test('WRITTEN_TO_NUMERIC maps one to 1', () => {
  expect(WRITTEN_TO_NUMERIC['one']).toBe(1);
});

test('WRITTEN_TO_NUMERIC maps twenty to 20', () => {
  expect(WRITTEN_TO_NUMERIC['twenty']).toBe(20);
});

test('NUMERIC_TO_WRITTEN maps 5 to five', () => {
  expect(NUMERIC_TO_WRITTEN[5]).toBe('five');
});

test('NUMERIC_TO_WRITTEN maps 42 to forty-two', () => {
  expect(NUMERIC_TO_WRITTEN[42]).toBe('forty-two');
});

