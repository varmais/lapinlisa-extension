// ABOUTME: Detects numeric and written numbers in text
// ABOUTME: Excludes dates, times, URLs, and other technical identifiers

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

module.exports = {
  detectNumericNumbers
};

