import { test, expect } from '@jest/globals';
import { WRITTEN_TO_NUMERIC, NUMERIC_TO_WRITTEN } from '../../data/finnish-numbers.js';

test('WRITTEN_TO_NUMERIC maps yksi to 1', () => {
  expect(WRITTEN_TO_NUMERIC['yksi']).toBe(1);
});

test('WRITTEN_TO_NUMERIC maps kymmenen to 10', () => {
  expect(WRITTEN_TO_NUMERIC['kymmenen']).toBe(10);
});

test('NUMERIC_TO_WRITTEN maps 3 to kolme', () => {
  expect(NUMERIC_TO_WRITTEN[3]).toBe('kolme');
});

