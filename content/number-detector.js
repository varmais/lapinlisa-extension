// ABOUTME: Detects numeric and written numbers in text
// ABOUTME: Excludes dates, times, URLs, and other technical identifiers

const { WRITTEN_TO_NUMERIC: EN_WRITTEN_TO_NUMERIC } = require('../data/english-numbers.js');
const { WRITTEN_TO_NUMERIC: FI_WRITTEN_TO_NUMERIC } = require('../data/finnish-numbers.js');

function detectNumericNumbers(text) {
  const matches = [];
  const regex = /\d+([.,]\d+)?/g;
  let match;
  
  while ((match = regex.exec(text)) !== null) {
    matches.push({
      value: parseFloat(match[0].replace(',', '.')),
      originalText: match[0],
      startIndex: match.index,
      endIndex: match.index + match[0].length
    });
  }
  
  return matches;
}

function detectWrittenNumbers(text, language = 'en') {
  const dictionary = language === 'fi' ? FI_WRITTEN_TO_NUMERIC : EN_WRITTEN_TO_NUMERIC;
  const matches = [];
  
  // Create regex pattern with word boundaries for all dictionary keys
  const words = Object.keys(dictionary);
  const pattern = new RegExp(`\\b(${words.join('|')})\\b`, 'gi');
  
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
  
  return false;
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
          fullText: text
        }
      });
    }
  }
  
  // Sort by position in text
  allMatches.sort((a, b) => a.position.startIndex - b.position.startIndex);
  
  return allMatches;
}

module.exports = {
  detectNumericNumbers,
  detectWrittenNumbers,
  isExcludedContext,
  detectNumbers
};

