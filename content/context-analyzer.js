// ABOUTME: Analyzes context around numbers to determine their type
// ABOUTME: Uses keyword matching and basic parsing to classify numbers

const KEYWORDS = {
  speed: ['km/h', 'mph', 'kmh', 'speed', 'velocity'],
  age: ['years old', 'age', 'aged'],
  price: ['€', '$', '£', 'price', 'cost'],
  quantity: ['children', 'items', 'pieces', 'count'],
  distance: ['km', 'miles', 'meters', 'distance']
};

function findKeywords(text, match, contextWindow = 50) {
  const start = Math.max(0, match.startIndex - contextWindow);
  const end = Math.min(text.length, match.endIndex + contextWindow);
  const context = text.substring(start, end);
  const contextLower = context.toLowerCase();
  
  const foundKeywords = [];
  
  for (const [type, keywords] of Object.entries(KEYWORDS)) {
    for (const keyword of keywords) {
      const keywordLower = keyword.toLowerCase();
      const keywordIndex = contextLower.indexOf(keywordLower);
      
      if (keywordIndex !== -1) {
        // Calculate distance from number
        const numberIndexInContext = match.startIndex - start;
        const distance = Math.abs(keywordIndex - numberIndexInContext);
        
        foundKeywords.push({
          type,
          text: keyword,
          distance,
          index: start + keywordIndex
        });
      }
    }
  }
  
  // Sort by distance (closer keywords first)
  foundKeywords.sort((a, b) => a.distance - b.distance);
  
  return foundKeywords;
}

function classifyMagnitude(value) {
  if (value <= 10) {
    return 'small';
  } else if (value <= 100) {
    return 'medium';
  } else {
    return 'large';
  }
}

module.exports = {
  findKeywords,
  classifyMagnitude
};

