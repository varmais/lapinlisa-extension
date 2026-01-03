import { test, expect } from '@jest/globals';
import { EXAGGERATION_RULES, selectRule, calculateMultiplier, applyConstraints, exaggerate } from '../../content/exaggeration-engine.js';

test('EXAGGERATION_RULES.speed.minMultiplier is 10.0', () => {
  expect(EXAGGERATION_RULES.speed.minMultiplier).toBe(10.0);
});

test('EXAGGERATION_RULES.age.maxValue is 2000', () => {
  expect(EXAGGERATION_RULES.age.maxValue).toBe(2000);
});

test('All rules have required properties', () => {
  for (const [type, rule] of Object.entries(EXAGGERATION_RULES)) {
    expect(rule).toHaveProperty('minMultiplier');
    expect(rule).toHaveProperty('maxMultiplier');
    expect(rule).toHaveProperty('magnitudeAdjustment');
    expect(rule.magnitudeAdjustment).toHaveProperty('small');
    expect(rule.magnitudeAdjustment).toHaveProperty('medium');
    expect(rule.magnitudeAdjustment).toHaveProperty('large');
  }
});

test('selectRule returns speed rule for speed type', () => {
  const context = { type: 'speed' };
  const result = selectRule(context);
  expect(result).toBe(EXAGGERATION_RULES.speed);
});

test('selectRule returns general rule for unknown type', () => {
  const context = { type: 'unknown' };
  const result = selectRule(context);
  expect(result).toBe(EXAGGERATION_RULES.general);
});

test('selectRule returns age rule for age type', () => {
  const context = { type: 'age' };
  const result = selectRule(context);
  expect(result).toBe(EXAGGERATION_RULES.age);
});

test('calculateMultiplier returns value in correct range for small speed', () => {
  const speedRule = EXAGGERATION_RULES.speed;
  const results = [];
  for (let i = 0; i < 10; i++) {
    const multiplier = calculateMultiplier(speedRule, 'small', 5);
    results.push(multiplier);
    expect(multiplier).toBeGreaterThanOrEqual(10.5); // 10.0 + 0.5
    expect(multiplier).toBeLessThanOrEqual(20.5); // 20.0 + 0.5
  }
  // Verify randomness - at least some variation
  const uniqueValues = new Set(results.map(r => Math.round(r * 10)));
  expect(uniqueValues.size).toBeGreaterThan(1);
});

test('calculateMultiplier returns value in correct range for large age', () => {
  const ageRule = EXAGGERATION_RULES.age;
  const multiplier = calculateMultiplier(ageRule, 'large', 80);
  expect(multiplier).toBeGreaterThanOrEqual(4.8); // 5.0 - 0.2
  expect(multiplier).toBeLessThanOrEqual(9.8); // 10.0 - 0.2
});

test('applyConstraints caps speed at maxValue', () => {
  const speedRule = EXAGGERATION_RULES.speed;
  const result = applyConstraints(350, speedRule);
  expect(result).toBe(350); // No longer capped at 300
});

test('applyConstraints caps age at maxValue', () => {
  const ageRule = EXAGGERATION_RULES.age;
  const result = applyConstraints(2500, ageRule);
  expect(result).toBe(2000);
});

test('applyConstraints preserves decimals for prices', () => {
  const priceRule = EXAGGERATION_RULES.price;
  const result = applyConstraints(50.123, priceRule, 2);
  expect(result).toBeCloseTo(50.12, 2);
});

test('applyConstraints ensures non-negative result', () => {
  const generalRule = EXAGGERATION_RULES.general;
  const result = applyConstraints(-10, generalRule);
  expect(result).toBeGreaterThanOrEqual(0);
  expect(result).toBe(0);
});

test('exaggerate returns value in correct range for speed', () => {
  const detectedNumber = { value: 50 };
  const context = { type: 'speed', magnitude: 'medium' };
  const results = [];

  for (let i = 0; i < 10; i++) {
    const result = exaggerate(detectedNumber, context);
    results.push(result);
    expect(result).toBeGreaterThanOrEqual(510); // 50 * 10.2
    expect(result).toBeLessThanOrEqual(1010); // 50 * 20.2
  }

  // Verify randomness - at least some variation
  const uniqueValues = new Set(results.map(r => Math.round(r)));
  expect(uniqueValues.size).toBeGreaterThan(1);
});

test('exaggerate returns value capped at maxValue for age', () => {
  const detectedNumber = { value: 300 }; // Use a larger value to trigger cap
  const context = { type: 'age', magnitude: 'medium' };
  const results = [];

  for (let i = 0; i < 10; i++) {
    const result = exaggerate(detectedNumber, context);
    results.push(result);
    expect(result).toBeLessThanOrEqual(2000); // New maxValue cap
  }
});
