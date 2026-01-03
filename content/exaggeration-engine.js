// ABOUTME: Applies exaggeration rules to numbers based on context
// ABOUTME: Uses predefined rules for common types with general fallback

const EXAGGERATION_RULES = {
  speed: {
    minMultiplier: 2.0,
    maxMultiplier: 4.0,
    maxValue: 300,
    magnitudeAdjustment: {
      small: 0.5,
      medium: 0.2,
      large: -0.3
    }
  },
  age: {
    minMultiplier: 1.5,
    maxMultiplier: 2.5,
    maxValue: 120,
    magnitudeAdjustment: {
      small: 0.3,
      medium: 0.1,
      large: -0.2
    }
  },
  price: {
    minMultiplier: 2.0,
    maxMultiplier: 3.5,
    magnitudeAdjustment: {
      small: 0.8,
      medium: 0.3,
      large: 0.1
    }
  },
  quantity: {
    minMultiplier: 2.5,
    maxMultiplier: 5.0,
    maxValue: 50,
    magnitudeAdjustment: {
      small: 1.0,
      medium: 0.5,
      large: 0.2
    }
  },
  distance: {
    minMultiplier: 2.0,
    maxMultiplier: 4.0,
    magnitudeAdjustment: {
      small: 0.5,
      medium: 0.2,
      large: 0.0
    }
  },
  general: {
    minMultiplier: 1.8,
    maxMultiplier: 3.0,
    magnitudeAdjustment: {
      small: 0.6,
      medium: 0.2,
      large: 0.0
    }
  }
};

function selectRule(context) {
  const type = context.type || 'general';
  return EXAGGERATION_RULES[type] || EXAGGERATION_RULES.general;
}

function calculateMultiplier(rule, magnitude, originalValue) {
  // Base multiplier: random between minMultiplier and maxMultiplier
  const baseMultiplier = rule.minMultiplier + 
    (Math.random() * (rule.maxMultiplier - rule.minMultiplier));
  
  // Add magnitude adjustment
  const adjustment = rule.magnitudeAdjustment[magnitude] || 0;
  const multiplier = baseMultiplier + adjustment;
  
  return multiplier;
}

function applyConstraints(result, rule, decimalPlaces = null) {
  // Cap at maxValue if defined
  if (rule.maxValue !== undefined && result > rule.maxValue) {
    result = rule.maxValue;
  }
  
  // Round to appropriate precision
  if (decimalPlaces !== null && decimalPlaces >= 0) {
    // Preserve decimal places for prices
    result = Math.round(result * Math.pow(10, decimalPlaces)) / Math.pow(10, decimalPlaces);
  } else {
    // Round to integer for counts/quantities
    result = Math.round(result);
  }
  
  // Ensure result is positive
  if (result < 0) {
    result = 0;
  }
  
  return result;
}

function exaggerate(detectedNumber, context, decimalPlaces = null) {
  const rule = selectRule(context);
  const magnitude = context.magnitude;
  const multiplier = calculateMultiplier(rule, magnitude, detectedNumber.value);
  let result = detectedNumber.value * multiplier;
  result = applyConstraints(result, rule, decimalPlaces);
  return result;
}

export { EXAGGERATION_RULES, selectRule, calculateMultiplier, applyConstraints, exaggerate };

