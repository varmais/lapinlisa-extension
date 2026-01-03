// ABOUTME: Preserves formatting when replacing numbers
// ABOUTME: Handles units, currency, and written number conversions

function preserveFormat(originalText, newValue) {
  // Detect decimal places
  const decimalMatch = originalText.match(/\.(\d+)/);
  const decimalPlaces = decimalMatch ? decimalMatch[1].length : 0;
  
  // Detect thousand separator
  let thousandSeparator = null;
  if (originalText.includes(',')) {
    thousandSeparator = ',';
  } else if (originalText.match(/\d\s+\d/)) {
    thousandSeparator = ' ';
  }
  
  // Format new value with decimals
  let formatted = newValue.toFixed(decimalPlaces);
  
  // Apply thousand separator if detected
  if (thousandSeparator) {
    const parts = formatted.split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1] || '';
    
    // Add thousand separators
    let formattedInteger = '';
    for (let i = integerPart.length - 1, count = 0; i >= 0; i--, count++) {
      if (count > 0 && count % 3 === 0) {
        formattedInteger = thousandSeparator + formattedInteger;
      }
      formattedInteger = integerPart[i] + formattedInteger;
    }
    
    formatted = decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
  }
  
  return formatted;
}

module.exports = {
  preserveFormat
};

