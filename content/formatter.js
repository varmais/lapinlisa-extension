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

function preserveUnits(originalText, newValue) {
  // Extract units/currency from original text
  // Remove the number part to get the unit part
  const numberPattern = /[\d.,\s]+/;
  const numberMatch = originalText.match(numberPattern);
  
  if (!numberMatch) {
    return String(newValue);
  }
  
  const numberPart = numberMatch[0];
  const unitPart = originalText.replace(numberPart, '').trim();
  
  if (!unitPart) {
    return String(newValue);
  }
  
  // Determine spacing - check if there was a space between number and unit
  const hasSpace = originalText.includes(numberPart + ' ') || 
                   originalText.includes(' ' + numberPart);
  
  // Currency symbols typically don't have space
  const currencySymbols = ['€', '$', '£'];
  const isCurrency = currencySymbols.some(symbol => unitPart.includes(symbol));
  
  if (isCurrency && originalText.startsWith(unitPart)) {
    // Currency before number: €50
    return unitPart + newValue;
  } else if (isCurrency && originalText.endsWith(unitPart)) {
    // Currency after number: 50€
    return newValue + unitPart;
  } else {
    // Unit after number with space: 50 km/h
    return newValue + ' ' + unitPart;
  }
}

module.exports = {
  preserveFormat,
  preserveUnits
};

