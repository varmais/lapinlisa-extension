const { EXAGGERATION_RULES, selectRule } = require('../../content/exaggeration-engine.js');

test('EXAGGERATION_RULES.speed.minMultiplier is 2.0', () => {
  expect(EXAGGERATION_RULES.speed.minMultiplier).toBe(2.0);
});

test('EXAGGERATION_RULES.age.maxValue is 120', () => {
  expect(EXAGGERATION_RULES.age.maxValue).toBe(120);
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

