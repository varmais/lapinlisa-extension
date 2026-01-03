// ABOUTME: Preserves formatting when replacing numbers
// ABOUTME: Handles units, currency, and written number conversions

import { NUMERIC_TO_WRITTEN as EN_NUMERIC_TO_WRITTEN } from '../data/english-numbers.js';
import { NUMERIC_TO_WRITTEN as FI_NUMERIC_TO_WRITTEN } from '../data/finnish-numbers.js';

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
  // newValue can be a number or already formatted string
  // If it's a number, format it with the same decimal places as original
  let newValueStr;
  if (typeof newValue === 'string') {
    newValueStr = newValue;
  } else {
    // Detect decimal places from original text
    const decimalMatch = originalText.match(/[.,](\d+)/);
    const decimalPlaces = decimalMatch ? decimalMatch[1].length : 0;
    newValueStr = newValue.toFixed(decimalPlaces);
  }
  
  // Currency symbols
  const currencySymbols = ['€', '$', '£'];
  
  // Check if currency is before the number
  const currencyBeforeNumber = currencySymbols.find(symbol => originalText.startsWith(symbol));
  if (currencyBeforeNumber) {
    // Currency before number: €50
    return currencyBeforeNumber + newValueStr;
  }
  
  // Extract units/currency from original text
  // Remove the number part to get the unit part
  // Don't include spaces in the number pattern to preserve spacing
  const numberPattern = /[\d.,]+/;
  const numberMatch = originalText.match(numberPattern);
  
  if (!numberMatch) {
    return newValueStr;
  }
  
  const numberPart = numberMatch[0];
  
  // Find where the number ends in the original text
  const numberEndIndex = originalText.indexOf(numberPart) + numberPart.length;
  const afterNumber = originalText.substring(numberEndIndex);
  const unitPart = afterNumber.trim();
  
  if (!unitPart) {
    return newValueStr;
  }
  
  // Check if there was a space between number and unit
  const hasSpaceBeforeUnit = afterNumber.startsWith(' ');
  
  // Check if it's a currency symbol
  const isCurrency = currencySymbols.some(symbol => unitPart.includes(symbol));
  
  if (isCurrency) {
    // Currency after number: 50€ or 50 €
    // Preserve the space if it was there originally
    return hasSpaceBeforeUnit ? newValueStr + ' ' + unitPart : newValueStr + unitPart;
  } else {
    // Unit after number with space: 50 km/h
    return newValueStr + ' ' + unitPart;
  }
}

function convertToWritten(value, language) {
  const dictionary = language === 'fi' ? FI_NUMERIC_TO_WRITTEN : EN_NUMERIC_TO_WRITTEN;
  
  // Round to integer for written conversion
  const intValue = Math.round(value);
  
  // Check if we have a direct mapping (0-100, 1000, 1000000)
  if (dictionary[intValue] !== undefined) {
    return dictionary[intValue];
  }
  
  // For values > 100 but < 1000, we'd need to handle "one hundred twenty-three"
  // But the plan says to keep it to 0-100 for now, so return the numeric value as string
  // if not found in dictionary
  return String(intValue);
}

function convertWrittenNumber(originalWritten, newValue, language) {
  // Simply convert the new numeric value to written form
  return convertToWritten(newValue, language);
}

function formatNumber(detectedNumber, exaggeratedValue) {
  if (detectedNumber.isWritten) {
    return convertWrittenNumber(
      detectedNumber.originalText,
      exaggeratedValue,
      detectedNumber.language
    );
  } else {
    let formatted = preserveFormat(detectedNumber.originalText, exaggeratedValue);
    formatted = preserveUnits(detectedNumber.originalText, formatted);
    return formatted;
  }
}

export { preserveFormat, preserveUnits, convertToWritten, convertWrittenNumber, formatNumber };

