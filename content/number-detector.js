// ABOUTME: Detects numeric and written numbers in text
// ABOUTME: Excludes dates, times, URLs, and other technical identifiers

import { WRITTEN_TO_NUMERIC as EN_WRITTEN_TO_NUMERIC } from '../data/english-numbers.js';
import { WRITTEN_TO_NUMERIC as FI_WRITTEN_TO_NUMERIC } from '../data/finnish-numbers.js';

// Pre-compile regex patterns for performance
const NUMERIC_PATTERN = /\d+([.,]\d+)?/g;

// Pre-compile written number patterns for each language
const EN_WRITTEN_PATTERN = (() => {
  const words = Object.keys(EN_WRITTEN_TO_NUMERIC);
  return new RegExp(`\\b(${words.join('|')})\\b`, 'gi');
})();

const FI_WRITTEN_PATTERN = (() => {
  const words = Object.keys(FI_WRITTEN_TO_NUMERIC);
  return new RegExp(`\\b(${words.join('|')})\\b`, 'gi');
})();

function detectNumericNumbers(text) {
  const matches = [];
  // Reset regex lastIndex to ensure fresh matching
  NUMERIC_PATTERN.lastIndex = 0;
  let match;
  
  while ((match = NUMERIC_PATTERN.exec(text)) !== null) {
    const matchedText = match[0];
    let value;
    
    // Handle thousand separators vs decimal separators
    // US format: "1,234.56" (comma = thousand, period = decimal)
    // European format: "1.234,56" (period = thousand, comma = decimal)
    // We detect based on pattern: if comma is followed by exactly 3 digits, it's likely a thousand separator
    // If comma is followed by 1-2 digits, it's likely a decimal separator
    
    if (matchedText.includes(',')) {
      // Split by comma to analyze
      const parts = matchedText.split(',');
      const lastPart = parts[parts.length - 1];
      
      // If last part after comma is 3 digits, it's likely a thousand separator
      // If last part is 1-2 digits, it's likely a decimal separator
      if (lastPart.length === 3 && /^\d{3}$/.test(lastPart) && parts.length > 1) {
        // Thousand separator: remove all commas
        value = parseFloat(matchedText.replace(/,/g, ''));
      } else if (lastPart.length <= 2 && /^\d{1,2}$/.test(lastPart)) {
        // Decimal separator: replace comma with dot
        value = parseFloat(matchedText.replace(',', '.'));
      } else {
        // Ambiguous case: try thousand separator first (US format is more common)
        // Remove commas and parse
        value = parseFloat(matchedText.replace(/,/g, ''));
      }
    } else {
      // No comma, parse normally
      value = parseFloat(matchedText);
    }
    
    matches.push({
      value: value,
      originalText: matchedText,
      startIndex: match.index,
      endIndex: match.index + matchedText.length
    });
  }
  
  return matches;
}

function detectWrittenNumbers(text, language = 'en') {
  const dictionary = language === 'fi' ? FI_WRITTEN_TO_NUMERIC : EN_WRITTEN_TO_NUMERIC;
  const pattern = language === 'fi' ? FI_WRITTEN_PATTERN : EN_WRITTEN_PATTERN;
  const matches = [];
  
  // Reset regex lastIndex to ensure fresh matching
  pattern.lastIndex = 0;
  
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const word = match[1].toLowerCase();
    if (dictionary[word] !== undefined) {
      matches.push({
        value: dictionary[word],
        originalText: match[1],
        startIndex: match.index,
        endIndex: match.index + match[0].length
      });
    }
  }
  
  return matches;
}

const YEAR_PATTERN = /(19|20)\d{2}/;
const DATE_PATTERNS = [
  /\d{1,2}\/\d{1,2}\/\d{2,4}/,  // 15/01/2024
  /\d{4}-\d{2}-\d{2}/,          // 2024-01-15
];

const TIME_PATTERNS = [
  /\d{1,2}:\d{2}(:\d{2})?/,     // 3:45 or 3:45:12
  /\d{1,2}:\d{2}\s*(AM|PM)/i,   // 3:45 PM
];

const TIME_WORDS = ['am', 'pm', 'o\'clock', 'oclock'];

const URL_PATTERNS = [
  /https?:\/\//i,
  /www\./i
];

const ID_PATTERNS = [
  /\bid\s*[:=]\s*\d+/i,
  /\bid\s+\d+/i
];

const PHONE_PATTERNS = [
  /\+?\d{1,4}[\s.-]?\(?\d{1,4}\)?[\s.-]?\d{1,4}[\s.-]?\d{1,9}/,  // Common phone formats
  /\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/,  // US format: 123-456-7890
  /\+\d{1,3}\s?\d{1,4}\s?\d{1,4}\s?\d{1,9}/,  // International format
];

const PHONE_WORDS = ['phone', 'telephone', 'mobile', 'cell', 'call'];

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
  'jan', 'feb', 'mar', 'apr', 'may', 'jun',
  'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
];

function isExcludedContext(text, match, contextWindow = 20) {
  const start = Math.max(0, match.startIndex - contextWindow);
  const end = Math.min(text.length, match.endIndex + contextWindow);
  const context = text.substring(start, end);
  const contextLower = context.toLowerCase();
  
  // Check for year patterns (1900-2100)
  if (match.value >= 1900 && match.value <= 2100 && match.originalText.length === 4) {
    if (YEAR_PATTERN.test(match.originalText)) {
      return true;
    }
  }
  
  // Check for date format patterns
  for (const pattern of DATE_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
  
  // Check for month names near the number
  for (const month of MONTH_NAMES) {
    if (contextLower.includes(month)) {
      // Check if month is within reasonable distance of the number
      const monthIndex = contextLower.indexOf(month);
      const numberIndexInContext = match.startIndex - start;
      const distance = Math.abs(monthIndex - numberIndexInContext);
      if (distance < 15) {
        return true;
      }
    }
  }
  
  // Check for time patterns
  for (const pattern of TIME_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
  
  // Check for time-related words
  for (const timeWord of TIME_WORDS) {
    if (contextLower.includes(timeWord)) {
      const timeWordIndex = contextLower.indexOf(timeWord);
      const numberIndexInContext = match.startIndex - start;
      const distance = Math.abs(timeWordIndex - numberIndexInContext);
      if (distance < 10) {
        return true;
      }
    }
  }
  
  // Check for URL patterns
  for (const pattern of URL_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
  
  // Check for ID patterns
  for (const pattern of ID_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
  
  // Check for phone number patterns
  for (const pattern of PHONE_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
  
  // Check for phone-related words
  for (const phoneWord of PHONE_WORDS) {
    if (contextLower.includes(phoneWord)) {
      const phoneWordIndex = contextLower.indexOf(phoneWord);
      const numberIndexInContext = match.startIndex - start;
      const distance = Math.abs(phoneWordIndex - numberIndexInContext);
      if (distance < 15) {
        return true;
      }
    }
  }
  
  return false;
}

function extractWordsBefore(text, position, maxWords = 5) {
  const beforeText = text.substring(0, position).trim();
  const words = beforeText.split(/\s+/);
  const startIndex = Math.max(0, words.length - maxWords);
  return words.slice(startIndex).join(' ');
}

function extractWordsAfter(text, position, maxWords = 5) {
  const afterText = text.substring(position).trim();
  const words = afterText.split(/\s+/);
  return words.slice(0, maxWords).join(' ');
}

function detectNumbers(text, options = {}) {
  const { language = 'en' } = options;
  const allMatches = [];
  
  // Detect numeric numbers
  const numericMatches = detectNumericNumbers(text);
  for (const match of numericMatches) {
    if (!isExcludedContext(text, match)) {
      allMatches.push({
        value: match.value,
        originalText: match.originalText,
        isWritten: false,
        language: language,
        position: {
          startIndex: match.startIndex,
          endIndex: match.endIndex
        },
        context: {
          before: extractWordsBefore(text, match.startIndex, 5),
          after: extractWordsAfter(text, match.endIndex, 5),
          fullText: text
        }
      });
    }
  }
  
  // Detect written numbers for both languages
  const enWrittenMatches = detectWrittenNumbers(text, 'en');
  for (const match of enWrittenMatches) {
    if (!isExcludedContext(text, match)) {
      allMatches.push({
        value: match.value,
        originalText: match.originalText,
        isWritten: true,
        language: 'en',
        position: {
          startIndex: match.startIndex,
          endIndex: match.endIndex
        },
        context: {
          before: extractWordsBefore(text, match.startIndex, 5),
          after: extractWordsAfter(text, match.endIndex, 5),
          fullText: text
        }
      });
    }
  }
  
  const fiWrittenMatches = detectWrittenNumbers(text, 'fi');
  for (const match of fiWrittenMatches) {
    if (!isExcludedContext(text, match)) {
      allMatches.push({
        value: match.value,
        originalText: match.originalText,
        isWritten: true,
        language: 'fi',
        position: {
          startIndex: match.startIndex,
          endIndex: match.endIndex
        },
        context: {
          before: extractWordsBefore(text, match.startIndex, 5),
          after: extractWordsAfter(text, match.endIndex, 5),
          fullText: text
        }
      });
    }
  }
  
  // Sort by position in text
  allMatches.sort((a, b) => a.position.startIndex - b.position.startIndex);
  
  return allMatches;
}

export { detectNumericNumbers, detectWrittenNumbers, isExcludedContext, detectNumbers };

