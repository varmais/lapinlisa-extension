// data/english-numbers.js
var BASIC_NUMBERS = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  thousand: 1e3,
  million: 1e6
};
var WRITTEN_TO_NUMERIC = { ...BASIC_NUMBERS };
var NUMERIC_TO_WRITTEN = {};
for (const [word, num] of Object.entries(BASIC_NUMBERS)) {
  if (num <= 100 || num >= 1e3) {
    NUMERIC_TO_WRITTEN[num] = word;
  }
}
var tens = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
var ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
for (let i = 21; i <= 99; i++) {
  const tensDigit = Math.floor(i / 10);
  const onesDigit = i % 10;
  const tensWord = tens[tensDigit - 2];
  const onesWord = ones[onesDigit];
  if (onesWord) {
    NUMERIC_TO_WRITTEN[i] = `${tensWord}-${onesWord}`;
  } else {
    NUMERIC_TO_WRITTEN[i] = tensWord;
  }
}

// data/finnish-numbers.js
var BASIC_NUMBERS2 = {
  nolla: 0,
  yksi: 1,
  kaksi: 2,
  kolme: 3,
  nelj\u00E4: 4,
  viisi: 5,
  kuusi: 6,
  seitsem\u00E4n: 7,
  kahdeksan: 8,
  yhdeks\u00E4n: 9,
  kymmenen: 10,
  yksitoista: 11,
  kaksitoista: 12,
  kolmetoista: 13,
  nelj\u00E4toista: 14,
  viisitoista: 15,
  kuusitoista: 16,
  seitsem\u00E4ntoista: 17,
  kahdeksantoista: 18,
  yhdeks\u00E4ntoista: 19,
  kaksikymment\u00E4: 20,
  kolmekymment\u00E4: 30,
  nelj\u00E4kymment\u00E4: 40,
  viisikymment\u00E4: 50,
  kuusikymment\u00E4: 60,
  seitsem\u00E4nkymment\u00E4: 70,
  kahdeksankymment\u00E4: 80,
  yhdeks\u00E4nkymment\u00E4: 90,
  sata: 100,
  tuhat: 1e3
};
var WRITTEN_TO_NUMERIC2 = { ...BASIC_NUMBERS2 };
var NUMERIC_TO_WRITTEN2 = {};
for (const [word, num] of Object.entries(BASIC_NUMBERS2)) {
  if (num <= 19 || num >= 100) {
    NUMERIC_TO_WRITTEN2[num] = word;
  }
}
var tens2 = [
  "kaksikymment\xE4",
  "kolmekymment\xE4",
  "nelj\xE4kymment\xE4",
  "viisikymment\xE4",
  "kuusikymment\xE4",
  "seitsem\xE4nkymment\xE4",
  "kahdeksankymment\xE4",
  "yhdeks\xE4nkymment\xE4"
];
var ones2 = ["", "yksi", "kaksi", "kolme", "nelj\xE4", "viisi", "kuusi", "seitsem\xE4n", "kahdeksan", "yhdeks\xE4n"];
for (let i = 21; i <= 99; i++) {
  const tensDigit = Math.floor(i / 10);
  const onesDigit = i % 10;
  const tensWord = tens2[tensDigit - 2];
  const onesWord = ones2[onesDigit];
  if (onesWord) {
    NUMERIC_TO_WRITTEN2[i] = `${tensWord}${onesWord}`;
  } else {
    NUMERIC_TO_WRITTEN2[i] = tensWord;
  }
}

// content/number-detector.js
var NUMERIC_PATTERN = /(?<!\d)[+-]?(?:\d{1,3}(?:[.,]\d{3})*|\d+)(?:[.,]\d+)?(?!\d)/g;
var EN_WRITTEN_PATTERN = (() => {
  const words = Object.keys(WRITTEN_TO_NUMERIC);
  return new RegExp(`\\b(${words.join("|")})\\b`, "gi");
})();
var FI_WRITTEN_PATTERN = (() => {
  const words = Object.keys(WRITTEN_TO_NUMERIC2);
  return new RegExp(`\\b(${words.join("|")})\\b`, "gi");
})();
function detectNumericNumbers(text) {
  const matches = [];
  NUMERIC_PATTERN.lastIndex = 0;
  let match;
  while ((match = NUMERIC_PATTERN.exec(text)) !== null) {
    const originalText = match[0];
    let value;
    let decimalPlaces = 0;
    if (originalText.includes(",") && !originalText.match(/,\d{3}(?!\d)/)) {
      value = parseFloat(originalText.replace(".", "").replace(",", "."));
      const decimalMatch = originalText.match(/,(\d+)/);
      decimalPlaces = decimalMatch ? decimalMatch[1].length : 0;
    } else {
      value = parseFloat(originalText.replace(/,/g, ""));
      const decimalMatch = originalText.match(/\.(\d+)/);
      decimalPlaces = decimalMatch ? decimalMatch[1].length : 0;
    }
    matches.push({
      value,
      originalText,
      startIndex: match.index,
      endIndex: match.index + originalText.length,
      decimalPlaces
      // Store detected decimal places
    });
  }
  return matches;
}
function detectWrittenNumbers(text, language = "en") {
  const dictionary = language === "fi" ? WRITTEN_TO_NUMERIC2 : WRITTEN_TO_NUMERIC;
  const pattern = language === "fi" ? FI_WRITTEN_PATTERN : EN_WRITTEN_PATTERN;
  const matches = [];
  pattern.lastIndex = 0;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const word = match[1].toLowerCase();
    if (dictionary[word] !== void 0) {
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
var YEAR_PATTERN = /(19|20)\d{2}/;
var DATE_PATTERNS = [
  /\d{1,2}\/\d{1,2}\/\d{2,4}/,
  // 15/01/2024
  /\d{4}-\d{2}-\d{2}/
  // 2024-01-15
];
var TIME_PATTERNS = [
  /\d{1,2}:\d{2}(:\d{2})?/,
  // 3:45 or 3:45:12
  /\d{1,2}:\d{2}\s*(AM|PM)/i
  // 3:45 PM
];
var TIME_WORDS = ["am", "pm", "o'clock", "oclock"];
var URL_PATTERNS = [
  /https?:\/\//i,
  /www\./i
];
var ID_PATTERNS = [
  /\bid\s*[:=]\s*\d+/i,
  /\bid\s+\d+/i
];
var PHONE_PATTERNS = [
  /\+?\d{1,4}[\s.-]?\(?\d{1,4}\)?[\s.-]?\d{1,4}[\s.-]?\d{1,9}/,
  // Common phone formats
  /\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/,
  // US format: 123-456-7890
  /\+\d{1,3}\s?\d{1,4}\s?\d{1,4}\s?\d{1,9}/
  // International format
];
var PHONE_WORDS = ["phone", "telephone", "mobile", "cell", "call"];
var MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec"
];
function isExcludedContext(text, match, contextWindow = 20) {
  const start = Math.max(0, match.startIndex - contextWindow);
  const end = Math.min(text.length, match.endIndex + contextWindow);
  const context = text.substring(start, end);
  const contextLower = context.toLowerCase();
  if (match.value >= 1900 && match.value <= 2100 && match.originalText && match.originalText.length === 4) {
    if (YEAR_PATTERN.test(match.originalText)) {
      return true;
    }
  }
  for (const pattern of DATE_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
  for (const month of MONTH_NAMES) {
    if (contextLower.includes(month)) {
      const monthIndex = contextLower.indexOf(month);
      const numberIndexInContext = match.startIndex - start;
      const distance = Math.abs(monthIndex - numberIndexInContext);
      if (distance < 15) {
        return true;
      }
    }
  }
  for (const pattern of TIME_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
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
  const fullTextContext = text.substring(Math.max(0, match.startIndex - 50), Math.min(text.length, match.endIndex + 50));
  for (const pattern of URL_PATTERNS) {
    if (pattern.test(fullTextContext)) {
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
  for (const pattern of ID_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
  for (const pattern of PHONE_PATTERNS) {
    if (pattern.test(context)) {
      return true;
    }
  }
  for (const phoneWord of PHONE_WORDS) {
    if (contextLower.includes(phoneWord)) {
      const phoneWordIndex = contextLower.indexOf(phoneWord);
      const numberIndexInContext = match.startIndex - start;
      const distance = Math.abs(phoneWordIndex - numberIndexInContext);
      if (distance < 15) {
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
  return words.slice(startIndex).join(" ");
}
function extractWordsAfter(text, position, maxWords = 5) {
  const afterText = text.substring(position).trim();
  const words = afterText.split(/\s+/);
  return words.slice(0, maxWords).join(" ");
}
function detectNumbers(text, options = {}) {
  const { language = "en" } = options;
  const allMatches = [];
  const numericMatches = detectNumericNumbers(text);
  for (const match of numericMatches) {
    if (!isExcludedContext(text, match)) {
      allMatches.push({
        value: match.value,
        originalText: match.originalText,
        isWritten: false,
        language,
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
  const allWrittenMatches = [];
  const enWrittenMatches = detectWrittenNumbers(text, "en");
  for (const match of enWrittenMatches) {
    if (!isExcludedContext(text, match)) {
      allWrittenMatches.push({ ...match, language: "en" });
    }
  }
  const fiWrittenMatches = detectWrittenNumbers(text, "fi");
  for (const match of fiWrittenMatches) {
    if (!isExcludedContext(text, match)) {
      allWrittenMatches.push({ ...match, language: "fi" });
    }
  }
  const writtenSequences = /* @__PURE__ */ new Set();
  if (allWrittenMatches.length >= 3) {
    const sorted = [...allWrittenMatches].sort((a, b) => a.startIndex - b.startIndex);
    for (let i = 0; i < sorted.length - 2; i++) {
      let consecutiveCount = 1;
      let currentEnd = sorted[i].endIndex;
      for (let j = i + 1; j < sorted.length; j++) {
        if (sorted[j].startIndex <= currentEnd + 5) {
          consecutiveCount++;
          currentEnd = Math.max(currentEnd, sorted[j].endIndex);
        } else {
          break;
        }
      }
      if (consecutiveCount >= 3) {
        for (let k = i; k < i + consecutiveCount; k++) {
          writtenSequences.add(sorted[k].startIndex);
        }
      }
    }
  }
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
  allMatches.sort((a, b) => {
    if (a.position.startIndex !== b.position.startIndex) {
      return a.position.startIndex - b.position.startIndex;
    }
    return a.isWritten ? 1 : -1;
  });
  return allMatches;
}

// content/context-analyzer.js
var KEYWORDS = {
  speed: ["km/h", "mph", "kmh", "speed", "velocity"],
  age: ["years old", "age", "aged"],
  price: ["\u20AC", "$", "\xA3", "price", "cost"],
  quantity: ["children", "items", "pieces", "count"],
  distance: ["km", "miles", "meters", "distance"]
};
var SEMANTIC_INDICATORS = {
  speed: ["driving", "drives", "drove", "traveling", "travels", "moving", "moves"],
  price: ["costs", "cost", "paid", "pays", "price", "priced", "worth", "buy", "bought", "sell", "sold"],
  quantity: ["has", "have", "had", "owns", "owned", "contains", "contained", "includes", "included"],
  distance: ["away", "from", "to", "traveled", "travelled", "journey"]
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
  foundKeywords.sort((a, b) => a.distance - b.distance);
  return foundKeywords;
}
function classifyMagnitude(value) {
  if (value <= 10) {
    return "small";
  } else if (value <= 100) {
    return "medium";
  } else {
    return "large";
  }
}
function determineTypeFromKeywords(keywords) {
  if (keywords.length === 0) {
    return null;
  }
  return keywords[0].type;
}
function calculateConfidence(keywords) {
  if (keywords.length === 0) {
    return 0;
  }
  const closestKeyword = keywords[0];
  let confidence = 0.5;
  if (closestKeyword.distance < 10) {
    confidence += 0.3;
  } else if (closestKeyword.distance < 20) {
    confidence += 0.2;
  } else if (closestKeyword.distance < 30) {
    confidence += 0.1;
  }
  if (keywords.length > 1) {
    confidence += Math.min(0.2, keywords.length * 0.05);
  }
  return Math.min(1, confidence);
}
function findSemanticIndicators(text, position) {
  const beforeText = text.substring(0, position.startIndex).trim();
  const afterText = text.substring(position.endIndex).trim();
  const beforeWords = beforeText.split(/\s+/).slice(-5);
  const afterWords = afterText.split(/\s+/).slice(0, 5);
  const allWords = [...beforeWords, ...afterWords].map((w) => w.toLowerCase().replace(/[.,!?;:]$/, ""));
  const foundIndicators = [];
  for (const [type, indicators] of Object.entries(SEMANTIC_INDICATORS)) {
    for (const indicator of indicators) {
      if (allWords.includes(indicator.toLowerCase())) {
        foundIndicators.push({ type, word: indicator });
      }
    }
  }
  return foundIndicators;
}
function analyzeContext(detectedNumber) {
  const keywords = findKeywords(
    detectedNumber.context.fullText,
    detectedNumber.position,
    50
  );
  let type = determineTypeFromKeywords(keywords);
  let confidence = calculateConfidence(keywords);
  if (!type || confidence < 0.3) {
    const semanticIndicators = findSemanticIndicators(
      detectedNumber.context.fullText,
      detectedNumber.position
    );
    if (semanticIndicators.length > 0) {
      type = semanticIndicators[0].type;
      confidence = Math.max(0.2, confidence + 0.3);
    }
  }
  const magnitude = classifyMagnitude(detectedNumber.value);
  return {
    type: type || "general",
    confidence,
    keywords: keywords.map((k) => k.text),
    magnitude
  };
}

// content/exaggeration-engine.js
var EXAGGERATION_RULES = {
  speed: {
    minMultiplier: 2,
    maxMultiplier: 4,
    maxValue: 300,
    magnitudeAdjustment: {
      small: 0.5,
      medium: 0.2,
      large: -0.3
    }
  },
  age: {
    minMultiplier: 1.5,
    maxMultiplier: 2.5,
    maxValue: 120,
    magnitudeAdjustment: {
      small: 0.3,
      medium: 0.1,
      large: -0.2
    }
  },
  price: {
    minMultiplier: 2,
    maxMultiplier: 3.5,
    magnitudeAdjustment: {
      small: 0.8,
      medium: 0.3,
      large: 0.1
    }
  },
  quantity: {
    minMultiplier: 2.5,
    maxMultiplier: 5,
    maxValue: 50,
    magnitudeAdjustment: {
      small: 1,
      medium: 0.5,
      large: 0.2
    }
  },
  distance: {
    minMultiplier: 2,
    maxMultiplier: 4,
    magnitudeAdjustment: {
      small: 0.5,
      medium: 0.2,
      large: 0
    }
  },
  general: {
    minMultiplier: 1.8,
    maxMultiplier: 3,
    magnitudeAdjustment: {
      small: 0.6,
      medium: 0.2,
      large: 0
    }
  }
};
function selectRule(context) {
  const type = context.type || "general";
  return EXAGGERATION_RULES[type] || EXAGGERATION_RULES.general;
}
function calculateMultiplier(rule, magnitude, originalValue) {
  const baseMultiplier = rule.minMultiplier + Math.random() * (rule.maxMultiplier - rule.minMultiplier);
  const adjustment = rule.magnitudeAdjustment[magnitude] || 0;
  const multiplier = baseMultiplier + adjustment;
  return multiplier;
}
function applyConstraints(result, rule, decimalPlaces = null) {
  if (rule.maxValue !== void 0 && result > rule.maxValue) {
    result = rule.maxValue;
  }
  if (decimalPlaces !== null && decimalPlaces >= 0) {
    result = Math.round(result * Math.pow(10, decimalPlaces)) / Math.pow(10, decimalPlaces);
  } else {
    result = Math.round(result);
  }
  if (result < 0) {
    result = 0;
  }
  return result;
}
function exaggerate(detectedNumber, context, decimalPlaces = null) {
  const rule = selectRule(context);
  const magnitude = context.magnitude;
  const multiplier = calculateMultiplier(rule, magnitude, detectedNumber.value);
  let result = detectedNumber.value * multiplier;
  result = applyConstraints(result, rule, decimalPlaces);
  return result;
}

// content/formatter.js
function preserveFormat(originalText, newValue) {
  const decimalMatch = originalText.match(/\.(\d+)/);
  const decimalPlaces = decimalMatch ? decimalMatch[1].length : 0;
  let thousandSeparator = null;
  if (originalText.includes(",")) {
    thousandSeparator = ",";
  } else if (originalText.match(/\d\s+\d/)) {
    thousandSeparator = " ";
  }
  let formatted = newValue.toFixed(decimalPlaces);
  if (thousandSeparator) {
    const parts = formatted.split(".");
    const integerPart = parts[0];
    const decimalPart = parts[1] || "";
    let formattedInteger = "";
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
  let newValueStr;
  if (typeof newValue === "string") {
    newValueStr = newValue;
  } else {
    const decimalMatch = originalText.match(/[.,](\d+)/);
    const decimalPlaces = decimalMatch ? decimalMatch[1].length : 0;
    newValueStr = newValue.toFixed(decimalPlaces);
  }
  const currencySymbols = ["\u20AC", "$", "\xA3"];
  const currencyBeforeNumber = currencySymbols.find((symbol) => originalText.startsWith(symbol));
  if (currencyBeforeNumber) {
    return currencyBeforeNumber + newValueStr;
  }
  const numberPattern = /[\d.,]+/;
  const numberMatch = originalText.match(numberPattern);
  if (!numberMatch) {
    return newValueStr;
  }
  const numberPart = numberMatch[0];
  const numberEndIndex = originalText.indexOf(numberPart) + numberPart.length;
  const afterNumber = originalText.substring(numberEndIndex);
  const unitPart = afterNumber.trim();
  if (!unitPart) {
    return newValueStr;
  }
  const hasSpaceBeforeUnit = afterNumber.startsWith(" ");
  const isCurrency = currencySymbols.some((symbol) => unitPart.includes(symbol));
  if (isCurrency) {
    return hasSpaceBeforeUnit ? newValueStr + " " + unitPart : newValueStr + unitPart;
  } else {
    return newValueStr + " " + unitPart;
  }
}
function convertToWritten(value, language) {
  const dictionary = language === "fi" ? NUMERIC_TO_WRITTEN2 : NUMERIC_TO_WRITTEN;
  const intValue = Math.round(value);
  if (dictionary[intValue] !== void 0) {
    return dictionary[intValue];
  }
  return String(intValue);
}
function convertWrittenNumber(originalWritten, newValue, language) {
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

// content/content-script.js
var processedNodes = /* @__PURE__ */ new WeakSet();
var contextCache = /* @__PURE__ */ new Map();
var MAX_CACHE_SIZE = 1e3;
var observer;
var debounceTimer;
async function debounceProcess() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    const enabled = await isExtensionEnabled();
    if (enabled) {
      processPage();
    }
  }, 100);
}
function setupMutationObserver() {
  if (observer) {
    observer.disconnect();
  }
  observer = new MutationObserver((mutations) => {
    let shouldProcess = false;
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        shouldProcess = true;
        break;
      }
    }
    if (shouldProcess) {
      debounceProcess();
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
}
function processTextNode(textNode) {
  const text = textNode.textContent;
  if (!text || text.trim().length === 0) {
    return [];
  }
  const detectedNumbers = detectNumbers(text);
  const replacements = [];
  for (const detected of detectedNumbers) {
    const beforeContext = detected.context.before.slice(-30);
    const afterContext = detected.context.after.slice(0, 30);
    const cacheKey = `${detected.value}_${detected.position.startIndex}_${beforeContext}_${afterContext}`;
    let context = contextCache.get(cacheKey);
    if (!context) {
      context = analyzeContext(detected);
      if (contextCache.size >= MAX_CACHE_SIZE) {
        const firstKey = contextCache.keys().next().value;
        contextCache.delete(firstKey);
      }
      contextCache.set(cacheKey, context);
    }
    const decimalPlaces = detected.decimalPlaces !== void 0 ? detected.decimalPlaces : detected.originalText.match(/[.,](\d+)/) ? detected.originalText.match(/[.,](\d+)/)[1].length : null;
    const exaggeratedValue = exaggerate(detected, context, decimalPlaces);
    const formatted = formatNumber(detected, exaggeratedValue);
    replacements.push({
      original: detected.originalText,
      replacement: formatted,
      startIndex: detected.position.startIndex,
      endIndex: detected.position.endIndex
    });
  }
  return replacements;
}
function replaceInTextNode(textNode, replacements) {
  if (replacements.length === 0) {
    return;
  }
  const sortedReplacements = [...replacements].sort((a, b) => b.startIndex - a.startIndex);
  const text = textNode.textContent;
  let newText = text;
  for (const replacement of sortedReplacements) {
    const before = newText.substring(0, replacement.startIndex);
    const after = newText.substring(replacement.endIndex);
    newText = before + replacement.replacement + after;
  }
  textNode.textContent = newText;
}
function getAllTextNodes(root) {
  const textNodes = [];
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node2) => {
        const parent = node2.parentElement;
        if (parent && ["SCRIPT", "STYLE", "CODE", "PRE"].includes(parent.tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );
  let node;
  while (node = walker.nextNode()) {
    textNodes.push(node);
  }
  return textNodes;
}
function processBatch(textNodes, startIndex, batchSize = 50) {
  const endIndex = Math.min(startIndex + batchSize, textNodes.length);
  for (let i = startIndex; i < endIndex; i++) {
    const textNode = textNodes[i];
    if (processedNodes.has(textNode)) {
      continue;
    }
    const replacements = processTextNode(textNode);
    if (replacements.length > 0) {
      replaceInTextNode(textNode, replacements);
      processedNodes.add(textNode);
    }
  }
  if (endIndex < textNodes.length) {
    if (window.requestIdleCallback) {
      requestIdleCallback(() => {
        processBatch(textNodes, endIndex, batchSize);
      }, { timeout: 1e3 });
    } else {
      setTimeout(() => {
        processBatch(textNodes, endIndex, batchSize);
      }, 0);
    }
  }
}
function processPage() {
  if (!document.body) {
    console.warn("Lapinlis\xE4: document.body not available yet");
    return;
  }
  const textNodes = getAllTextNodes(document.body);
  console.log("Lapinlis\xE4: Found", textNodes.length, "text nodes to process");
  if (textNodes.length > 0) {
    processBatch(textNodes, 0, 50);
  } else {
    console.warn("Lapinlis\xE4: No text nodes found on page");
  }
}
async function isExtensionEnabled() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: "getState" }, (response) => {
      if (chrome.runtime.lastError) {
        console.log("Lapinlis\xE4: Could not query background state, defaulting to enabled:", chrome.runtime.lastError.message);
        resolve(true);
      } else {
        resolve(response?.enabled ?? true);
      }
    });
  });
}
console.log("Lapinlis\xE4 content script loaded");
function initializeExtension() {
  if (!document.body) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initializeExtension);
      return;
    }
  }
  (async () => {
    try {
      const enabled = await isExtensionEnabled();
      console.log("Lapinlis\xE4: Extension enabled:", enabled);
      if (enabled) {
        processPage();
        setupMutationObserver();
      }
    } catch (error) {
      console.error("Lapinlis\xE4: Error initializing extension:", error);
      processPage();
      setupMutationObserver();
    }
  })();
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeExtension);
} else {
  initializeExtension();
}
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "toggle") {
    if (message.enabled) {
      processPage();
      setupMutationObserver();
    } else {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    }
  }
});
