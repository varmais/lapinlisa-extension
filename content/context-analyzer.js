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

function determineTypeFromKeywords(keywords) {
  if (keywords.length === 0) {
    return null;
  }
  
  // Get the closest keyword (first in sorted array)
  return keywords[0].type;
}

function calculateConfidence(keywords) {
  if (keywords.length === 0) {
    return 0;
  }
  
  // Base confidence on number of keywords and their proximity
  const closestKeyword = keywords[0];
  let confidence = 0.5; // Base confidence
  
  // Increase confidence for closer keywords
  if (closestKeyword.distance < 10) {
    confidence += 0.3;
  } else if (closestKeyword.distance < 20) {
    confidence += 0.2;
  } else if (closestKeyword.distance < 30) {
    confidence += 0.1;
  }
  
  // Increase confidence for multiple matching keywords
  if (keywords.length > 1) {
    confidence += Math.min(0.2, keywords.length * 0.05);
  }
  
  return Math.min(1.0, confidence);
}

function analyzeContext(detectedNumber) {
  const keywords = findKeywords(
    detectedNumber.context.fullText,
    detectedNumber.position,
    50
  );
  
  const type = determineTypeFromKeywords(keywords);
  const confidence = calculateConfidence(keywords);
  const magnitude = classifyMagnitude(detectedNumber.value);
  
  return {
    type: type || 'general',
    confidence,
    keywords: keywords.map(k => k.text),
    magnitude
  };
}

module.exports = {
  findKeywords,
  classifyMagnitude,
  analyzeContext
};

