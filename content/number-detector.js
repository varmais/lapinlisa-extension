// ABOUTME: Detects numeric and written numbers in text
// ABOUTME: Excludes dates, times, URLs, and other technical identifiers

import { WRITTEN_TO_NUMERIC as EN_WRITTEN_TO_NUMERIC } from '../data/english-numbers.js';
import { WRITTEN_TO_NUMERIC as FI_WRITTEN_TO_NUMERIC } from '../data/finnish-numbers.js';

// Pre-compile regex patterns for performance
// Updated to handle thousand separators (space or comma) and decimal separators (dot or comma)
// It captures the full number string, including separators.
const NUMERIC_PATTERN = /(?<!\d)[+-]?(?:\d{1,3}(?:[.,]\d{3})*|\d+)(?:[.,]\d+)?(?!\d)/g;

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
    const originalText = match[0];
    let value;
    let decimalPlaces = 0;

    // Determine if comma is a thousand separator or decimal separator
    // Heuristic: if a comma is followed by exactly three digits, it's a thousand separator.
    // Otherwise, it's likely a decimal separator (e.g., in European formats).
    if (originalText.includes(',') && !originalText.match(/,\d{3}(?!\d)/)) {
      // Treat comma as decimal separator
      value = parseFloat(originalText.replace('.', '').replace(',', '.'));
      const decimalMatch = originalText.match(/,(\d+)/);
      decimalPlaces = decimalMatch ? decimalMatch[1].length : 0;
    } else {
      // Treat comma as thousand separator, dot as decimal
      value = parseFloat(originalText.replace(/,/g, ''));
      const decimalMatch = originalText.match(/\.(\d+)/);
      decimalPlaces = decimalMatch ? decimalMatch[1].length : 0;
    }

    matches.push({
      value: value,
      originalText: originalText,
      startIndex: match.index,
      endIndex: match.index + originalText.length,
      decimalPlaces: decimalPlaces // Store detected decimal places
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
  if (match.value >= 1900 && match.value <= 2100 && match.originalText && match.originalText.length === 4) {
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
  
  // Check for URL patterns - need to check if number is within URL
  // Check the full text, not just context, to catch URLs that span the context window
  const fullTextContext = text.substring(Math.max(0, match.startIndex - 50), Math.min(text.length, match.endIndex + 50));
  for (const pattern of URL_PATTERNS) {
    if (pattern.test(fullTextContext)) {
      // Check if the number is actually part of the URL (not just nearby)
      const urlMatch = fullTextContext.match(/https?:\/\/[^\s]+/i) || fullTextContext.match(/www\.[^\s]+/i);
      if (urlMatch) {
        const urlStartInFullText = text.indexOf(urlMatch[0], Math.max(0, match.startIndex - 50));
        if (urlStartInFullText !== -1) {
          const urlEndInFullText = urlStartInFullText + urlMatch[0].length;
          if (match.startIndex >= urlStartInFullText && match.endIndex <= urlEndInFullText) {
            return true;
          }
        }
      }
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
  
  // Check for phone-related words - only exclude if number is part of phone pattern
  for (const phoneWord of PHONE_WORDS) {
    if (contextLower.includes(phoneWord)) {
      const phoneWordIndex = contextLower.indexOf(phoneWord);
      const numberIndexInContext = match.startIndex - start;
      const distance = Math.abs(phoneWordIndex - numberIndexInContext);
      // Only exclude if close AND part of a phone number pattern
      if (distance < 15) {
        // Check if there's a phone pattern that includes this number
        for (const pattern of PHONE_PATTERNS) {
          if (pattern.test(context)) {
            return true;
          }
        }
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
        decimalPlaces: match.decimalPlaces || 0,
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
  // Collect all written matches first to check for sequences
  const allWrittenMatches = [];
  const enWrittenMatches = detectWrittenNumbers(text, 'en');
  for (const match of enWrittenMatches) {
    if (!isExcludedContext(text, match)) {
      allWrittenMatches.push({...match, language: 'en'});
    }
  }
  
  const fiWrittenMatches = detectWrittenNumbers(text, 'fi');
  for (const match of fiWrittenMatches) {
    if (!isExcludedContext(text, match)) {
      allWrittenMatches.push({...match, language: 'fi'});
    }
  }
  
  // Check for sequences of consecutive written numbers (like "One two three four five")
  // If 3+ written numbers appear consecutively, exclude them as they're likely a sequence
  const writtenSequences = new Set();
  if (allWrittenMatches.length >= 3) {
    // Sort by position
    const sorted = [...allWrittenMatches].sort((a, b) => a.startIndex - b.startIndex);
    for (let i = 0; i < sorted.length - 2; i++) {
      // Check if we have 3+ consecutive written numbers
      let consecutiveCount = 1;
      let currentEnd = sorted[i].endIndex;
      for (let j = i + 1; j < sorted.length; j++) {
        // Check if next number starts within 5 characters of previous end (allowing for spaces)
        if (sorted[j].startIndex <= currentEnd + 5) {
          consecutiveCount++;
          currentEnd = Math.max(currentEnd, sorted[j].endIndex);
        } else {
          break;
        }
      }
      // If we found 3+ consecutive written numbers, mark them as sequence
      if (consecutiveCount >= 3) {
        for (let k = i; k < i + consecutiveCount; k++) {
          writtenSequences.add(sorted[k].startIndex);
        }
      }
    }
  }
  
  // Add written numbers that are not part of sequences
  for (const match of allWrittenMatches) {
    if (!writtenSequences.has(match.startIndex)) {
      allMatches.push({
        value: match.value,
        originalText: match.originalText,
        isWritten: true,
        language: match.language,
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
  
  // Sort by position in text, but prioritize numeric numbers over written numbers at the same position
  allMatches.sort((a, b) => {
    if (a.position.startIndex !== b.position.startIndex) {
      return a.position.startIndex - b.position.startIndex;
    }
    // If at same position, numeric numbers come first
    return a.isWritten ? 1 : -1;
  });
  
  return allMatches;
}

export { detectNumericNumbers, detectWrittenNumbers, isExcludedContext, detectNumbers };

