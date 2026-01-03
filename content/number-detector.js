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

module.exports = {
  detectNumericNumbers,
  detectWrittenNumbers
};

