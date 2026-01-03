# Lapinlisä Implementation Plan

## Overview

This document provides a step-by-step implementation plan for the Lapinlisä browser extension. Each task is designed to be small, testable, and committable. Follow TDD principles: write tests first, make them pass, then refactor.

**Key Principles:**
- **TDD**: Write failing test → Make it pass → Refactor
- **DRY**: Don't Repeat Yourself - extract common patterns
- **YAGNI**: You Aren't Gonna Need It - only build what's needed now
- **Frequent Commits**: Commit after each passing test suite
- **Small Tasks**: Each task should take 15-30 minutes

**Prerequisites:**
- Node.js installed (for testing tools)
- A Chromium browser (Chrome, Edge, or Brave)
- Basic knowledge of JavaScript, DOM manipulation, and browser extensions

**Reference Documents:**
- `SPEC.md` - Full technical specification
- `AGENTS.md` - Development rules and guidelines

---

## Phase 1: Foundation

### Task 1.1: Initialize Project Structure

**Goal:** Create the basic directory structure for the extension.

**Files to Create:**
- `manifest.json` (root)
- `background/` (directory)
- `content/` (directory)
- `data/` (directory)
- `icons/` (directory)
- `tests/` (directory)
- `.gitignore` (root)

**Steps:**
1. Create all directories listed above
2. Create `.gitignore` with:
   ```
   node_modules/
   *.log
   .DS_Store
   *.swp
   *.swo
   *~
   ```

**Testing:**
- Verify all directories exist
- Verify `.gitignore` is in place

**Commit:** `chore: initialize project structure`

---

### Task 1.2: Create Basic manifest.json

**Goal:** Set up the extension manifest with minimal required fields.

**Files to Create/Modify:**
- `manifest.json`

**Steps:**
1. Create `manifest.json` with Manifest V3 structure
2. Include:
   - `manifest_version: 3`
   - `name: "Lapinlisä"`
   - `version: "0.1.0"`
   - `description: "Exaggerates numbers on web pages"`
   - `permissions: ["activeTab", "storage"]`
   - `background.service_worker: "background/service-worker.js"`
   - `action.default_icon` (placeholder paths for now)
   - `content_scripts` array (empty for now)

**Reference:** 
- Chrome Extension Manifest V3 docs: https://developer.chrome.com/docs/extensions/mv3/manifest/
- See `SPEC.md` section "Component Responsibilities" → `manifest.json`

**Testing:**
- Load extension in Chrome (chrome://extensions → Developer mode → Load unpacked)
- Verify no errors in extension management page
- Extension should appear in extensions list (even if non-functional)

**Commit:** `feat: add basic manifest.json`

---

### Task 1.3: Create Placeholder Icons

**Goal:** Add basic icon assets so the extension has a visual presence.

**Files to Create:**
- `icons/icon-16.png`
- `icons/icon-48.png`
- `icons/icon-128.png`

**Steps:**
1. Create simple placeholder icons (can be colored squares with "L" text, or use any image editor)
2. Sizes: 16x16, 48x48, 128x128 pixels
3. Update `manifest.json` to reference these icons in `action.default_icon`

**Testing:**
- Reload extension in Chrome
- Verify icon appears in toolbar
- Verify icon appears in extension management page

**Commit:** `feat: add placeholder icons`

---

### Task 1.4: Create Basic Background Service Worker

**Goal:** Set up the background service worker that will manage extension state.

**Files to Create:**
- `background/service-worker.js`

**Steps:**
1. Create service worker file
2. Add basic structure:
   - Listen for `chrome.action.onClicked` event
   - Store enabled/disabled state per tab using `chrome.storage.session`
   - Update icon based on state (for now, just log to console)

**Reference:**
- Chrome Extension Service Workers: https://developer.chrome.com/docs/extensions/mv3/service_workers/
- Chrome Storage API: https://developer.chrome.com/docs/extensions/reference/storage/
- See `SPEC.md` section "Component Responsibilities" → `background/service-worker.js`

**Code Structure:**
```javascript
// ABOUTME: Background service worker for Lapinlisä extension
// ABOUTME: Manages extension state (enabled/disabled) per tab

chrome.action.onClicked.addListener(async (tab) => {
  // Get current state for this tab
  // Toggle state
  // Save state
  // Update icon (placeholder for now)
  console.log('Extension toggled for tab:', tab.id);
});
```

**Testing:**
1. Reload extension
2. Open browser console (right-click extension icon → Inspect popup, or use chrome://extensions → Service worker → Inspect)
3. Click extension icon
4. Verify console log appears
5. Check `chrome.storage.session` in console: `chrome.storage.session.get(null, console.log)`

**Commit:** `feat: add basic background service worker with state management`

---

### Task 1.5: Set Up Testing Framework

**Goal:** Configure a testing framework for unit tests.

**Files to Create:**
- `package.json`
- `tests/setup.js` (if needed)

**Steps:**
1. Initialize npm: `npm init -y`
2. Install testing dependencies:
   - `npm install --save-dev jest`
   - `npm install --save-dev @jest/globals` (if needed for ESM)
3. Create `package.json` scripts:
   - `"test": "jest"`
   - `"test:watch": "jest --watch"`
4. Create `jest.config.js` with:
   - Test environment: `node`
   - Test match pattern: `**/*.test.js`
   - Coverage directory: `coverage/`

**Reference:**
- Jest documentation: https://jestjs.io/docs/getting-started

**Testing:**
1. Create `tests/example.test.js`:
   ```javascript
   test('example test', () => {
     expect(1 + 1).toBe(2);
   });
   ```
2. Run `npm test`
3. Verify test passes

**Commit:** `chore: set up Jest testing framework`

---

### Task 1.6: Create Basic Content Script Skeleton

**Goal:** Create the content script file that will process page content.

**Files to Create:**
- `content/content-script.js`

**Steps:**
1. Create content script file
2. Add basic structure that:
   - Logs to console when script loads
   - Checks if extension is enabled (query background script)
   - If enabled, logs "Extension active" (no processing yet)

**Reference:**
- Chrome Content Scripts: https://developer.chrome.com/docs/extensions/mv3/content_scripts/
- See `SPEC.md` section "Component Responsibilities" → `content/content-script.js`

**Code Structure:**
```javascript
// ABOUTME: Main content script for Lapinlisä extension
// ABOUTME: Coordinates number detection, context analysis, exaggeration, and formatting

console.log('Lapinlisä content script loaded');

// Check if extension is enabled for this tab
// TODO: Query background script for state
// TODO: If enabled, process page
```

**Update manifest.json:**
- Add content script entry:
  ```json
  "content_scripts": [{
    "matches": ["<all_urls>"],
    "js": ["content/content-script.js"],
    "run_at": "document_idle"
  }]
  ```

**Testing:**
1. Reload extension
2. Open any webpage
3. Open browser DevTools console (F12)
4. Verify "Lapinlisä content script loaded" appears in console

**Commit:** `feat: add basic content script skeleton`

---

## Phase 2: Number Detection

### Task 2.1: Create English Number Dictionary

**Goal:** Create a data structure mapping English written numbers to numeric values.

**Files to Create:**
- `data/english-numbers.js`

**Steps:**
1. Create module that exports:
   - `WRITTEN_TO_NUMERIC`: Object mapping written numbers to values (one→1, two→2, ..., hundred→100, thousand→1000)
   - `NUMERIC_TO_WRITTEN`: Reverse mapping (1→"one", 2→"two", etc.)
   - Support numbers 0-100, plus "hundred", "thousand", "million"
   - Handle common variations (e.g., "fifteen" vs "fifteen")

**Reference:**
- See `SPEC.md` section "Component Responsibilities" → `data/english-numbers.js`
- Common English number words: zero, one, two, three, ..., ten, eleven, twelve, thirteen, ..., twenty, thirty, ..., hundred, thousand

**Code Structure:**
```javascript
// ABOUTME: English written number dictionary
// ABOUTME: Maps between written English numbers and numeric values

export const WRITTEN_TO_NUMERIC = {
  zero: 0,
  one: 1,
  two: 2,
  // ... continue to 100
  hundred: 100,
  thousand: 1000,
  million: 1000000
};

export const NUMERIC_TO_WRITTEN = {
  0: 'zero',
  1: 'one',
  // ... reverse mapping
};
```

**Testing:**
1. Create `tests/data/english-numbers.test.js`
2. Test cases:
   - `WRITTEN_TO_NUMERIC['one']` should be `1`
   - `WRITTEN_TO_NUMERIC['twenty']` should be `20`
   - `NUMERIC_TO_WRITTEN[5]` should be `'five'`
   - `NUMERIC_TO_WRITTEN[42]` should be `'forty-two'` (handle compound numbers)
3. Run tests: `npm test tests/data/english-numbers.test.js`
4. Make tests pass

**Commit:** `feat: add English number dictionary`

---

### Task 2.2: Create Finnish Number Dictionary

**Goal:** Create a data structure mapping Finnish written numbers to numeric values.

**Files to Create:**
- `data/finnish-numbers.js`

**Steps:**
1. Similar structure to English dictionary
2. Support Finnish numbers: yksi, kaksi, kolme, ..., kymmenen, yksitoista, kaksitoista, ..., sata, tuhat
3. Handle Finnish grammatical forms if needed (basic forms for now)

**Reference:**
- See `SPEC.md` section "Component Responsibilities" → `data/finnish-numbers.js`
- Finnish numbers: yksi (1), kaksi (2), kolme (3), neljä (4), viisi (5), kuusi (6), seitsemän (7), kahdeksan (8), yhdeksän (9), kymmenen (10), yksitoista (11), ..., kaksikymmentä (20), ..., sata (100), tuhat (1000)

**Testing:**
1. Create `tests/data/finnish-numbers.test.js`
2. Test cases:
   - `WRITTEN_TO_NUMERIC['yksi']` should be `1`
   - `WRITTEN_TO_NUMERIC['kymmenen']` should be `10`
   - `NUMERIC_TO_WRITTEN[3]` should be `'kolme'`
3. Run tests and make them pass

**Commit:** `feat: add Finnish number dictionary`

---

### Task 2.3: Implement Basic Numeric Pattern Detection

**Goal:** Detect numeric patterns in text using regex.

**Files to Create:**
- `content/number-detector.js`

**Steps:**
1. Create `detectNumericNumbers(text)` function
2. Use regex pattern: `/\d+([.,]\d+)?/g` to find numbers
3. Return array of matches with:
   - `value`: parsed numeric value
   - `originalText`: original matched text
   - `startIndex`: position in text
   - `endIndex`: position in text

**Reference:**
- See `SPEC.md` section "Algorithms" → "Number Detection Algorithm" → "Numeric Detection"
- See `SPEC.md` section "Data Structures" → `DetectedNumber`

**Code Structure:**
```javascript
// ABOUTME: Detects numeric and written numbers in text
// ABOUTME: Excludes dates, times, URLs, and other technical identifiers

export function detectNumericNumbers(text) {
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
```

**Testing:**
1. Create `tests/content/number-detector.test.js`
2. Test cases:
   - `detectNumericNumbers("The car was driving 50 km/h")` should find `50`
   - `detectNumericNumbers("Price is 12.99 euros")` should find `12.99`
   - `detectNumericNumbers("No numbers here")` should return empty array
   - `detectNumericNumbers("Multiple 5 numbers 10 here 3.14")` should find all three
3. Write failing tests first (TDD)
4. Implement function
5. Make tests pass

**Commit:** `feat: implement basic numeric number detection`

---

### Task 2.4: Implement Written Number Detection

**Goal:** Detect written numbers (English and Finnish) in text.

**Files to Modify:**
- `content/number-detector.js`

**Steps:**
1. Add `detectWrittenNumbers(text, language)` function
2. Import English and Finnish dictionaries
3. Search text for written number words
4. Handle word boundaries (don't match "one" in "phone")
5. Return matches in same format as numeric detection

**Reference:**
- See `SPEC.md` section "Algorithms" → "Number Detection Algorithm" → "Written Number Detection"

**Code Structure:**
```javascript
import { WRITTEN_TO_NUMERIC as EN_WRITTEN_TO_NUMERIC } from '../data/english-numbers.js';
import { WRITTEN_TO_NUMERIC as FI_WRITTEN_TO_NUMERIC } from '../data/finnish-numbers.js';

export function detectWrittenNumbers(text, language = 'en') {
  const dictionary = language === 'fi' ? FI_WRITTEN_TO_NUMERIC : EN_WRITTEN_TO_NUMERIC;
  const matches = [];
  
  // Use word boundary regex to find written numbers
  // Match against dictionary keys
  // Return matches with positions
  
  return matches;
}
```

**Testing:**
1. Add tests to `tests/content/number-detector.test.js`
2. Test cases:
   - `detectWrittenNumbers("She had three children", "en")` should find "three"
   - `detectWrittenNumbers("Nainen oli kolme lasta", "fi")` should find "kolme"
   - `detectWrittenNumbers("phone number", "en")` should NOT match "one" in "phone"
   - Handle case-insensitive matching
3. Write failing tests first
4. Implement function
5. Make tests pass

**Commit:** `feat: implement written number detection`

---

### Task 2.5: Implement Exclusion Heuristics for Dates

**Goal:** Filter out numbers that are part of dates.

**Files to Modify:**
- `content/number-detector.js`

**Steps:**
1. Add `isExcludedContext(text, match, contextWindow = 20)` function
2. Check for date patterns:
   - Years: 4-digit numbers (1900-2100 range)
   - Date formats: "Jan 15", "15/01/2024", "2024-01-15"
   - Month names near numbers
3. Return `true` if number should be excluded

**Reference:**
- See `SPEC.md` section "Algorithms" → "Number Detection Algorithm" → "Exclusion Heuristics"

**Code Structure:**
```javascript
const YEAR_PATTERN = /(19|20)\d{2}/;
const DATE_PATTERNS = [
  /\d{1,2}\/\d{1,2}\/\d{2,4}/,  // 15/01/2024
  /\d{4}-\d{2}-\d{2}/,          // 2024-01-15
  // Month names + numbers
];

function isExcludedContext(text, match, contextWindow = 20) {
  const start = Math.max(0, match.startIndex - contextWindow);
  const end = Math.min(text.length, match.endIndex + contextWindow);
  const context = text.substring(start, end);
  
  // Check for date patterns
  // Check for year patterns
  // Return true if excluded
}
```

**Testing:**
1. Add tests to `tests/content/number-detector.test.js`
2. Test cases:
   - `isExcludedContext("Born in 2024", {value: 2024, ...})` should return `true`
   - `isExcludedContext("15/01/2024", {value: 15, ...})` should return `true`
   - `isExcludedContext("Speed was 50 km/h", {value: 50, ...})` should return `false`
   - `isExcludedContext("January 15, 2024", {value: 15, ...})` should return `true`
3. Write failing tests first
4. Implement function
5. Make tests pass

**Commit:** `feat: add date exclusion heuristics`

---

### Task 2.6: Implement Exclusion Heuristics for Times

**Goal:** Filter out numbers that are part of time expressions.

**Files to Modify:**
- `content/number-detector.js`

**Steps:**
1. Extend `isExcludedContext` to check for time patterns:
   - "3:45 PM", "14:30", "3:45:12"
   - Time-related words: "AM", "PM", "o'clock"
2. Add time pattern regex

**Testing:**
1. Add tests:
   - `isExcludedContext("Time is 3:45 PM", {value: 3, ...})` should return `true`
   - `isExcludedContext("Meeting at 14:30", {value: 14, ...})` should return `true`
   - `isExcludedContext("50 items", {value: 50, ...})` should return `false`
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: add time exclusion heuristics`

---

### Task 2.7: Implement Exclusion Heuristics for URLs and Technical Content

**Goal:** Filter out numbers in URLs, IDs, and technical identifiers.

**Files to Modify:**
- `content/number-detector.js`

**Steps:**
1. Extend `isExcludedContext` to check for:
   - URLs: `http://`, `https://`, `www.`
   - IDs: "ID: 12345", "id=123", patterns with "id" keyword
   - Technical content: numbers inside `<code>`, `<pre>`, `<script>` tags
2. For DOM context: check if number is inside excluded elements

**Reference:**
- See `SPEC.md` section "Algorithms" → "Number Detection Algorithm" → "Exclusion Heuristics"

**Testing:**
1. Add tests:
   - `isExcludedContext("Visit https://example.com/page123", {value: 123, ...})` should return `true`
   - `isExcludedContext("ID: 12345", {value: 12345, ...})` should return `true`
   - `isExcludedContext("Price is 50", {value: 50, ...})` should return `false`
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: add URL and technical content exclusion heuristics`

---

### Task 2.8: Integrate Detection with Exclusion

**Goal:** Combine detection functions with exclusion heuristics.

**Files to Modify:**
- `content/number-detector.js`

**Steps:**
1. Create main `detectNumbers(text, options)` function that:
   - Calls `detectNumericNumbers(text)`
   - Calls `detectWrittenNumbers(text, language)` for both languages
   - Filters results through `isExcludedContext`
   - Returns unified array of `DetectedNumber` objects
2. Format return values according to `DetectedNumber` structure from SPEC

**Reference:**
- See `SPEC.md` section "Data Structures" → `DetectedNumber`

**Testing:**
1. Add integration tests:
   - `detectNumbers("Car was driving 50 km/h")` should return one match (not excluded)
   - `detectNumbers("Born in 2024")` should return empty array (excluded)
   - `detectNumbers("She had three children")` should return one match
   - `detectNumbers("Meeting at 3:45 PM")` should return empty array (excluded)
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: integrate number detection with exclusion heuristics`

---

## Phase 3: Context Analysis

### Task 3.1: Implement Keyword Matching System

**Goal:** Create a system to match keywords that indicate number type.

**Files to Create:**
- `content/context-analyzer.js`

**Steps:**
1. Create keyword dictionaries for each number type:
   - Speed: ["km/h", "mph", "kmh", "speed", "velocity"]
   - Age: ["years old", "age", "aged"]
   - Price: ["€", "$", "£", "price", "cost"]
   - Quantity: ["children", "items", "pieces", "count"]
   - Distance: ["km", "miles", "meters", "distance"]
2. Create `findKeywords(text, contextWindow)` function that searches for keywords near a number

**Reference:**
- See `SPEC.md` section "Algorithms" → "Context Analysis Algorithm" → "Keyword Matching"

**Code Structure:**
```javascript
// ABOUTME: Analyzes context around numbers to determine their type
// ABOUTME: Uses keyword matching and basic parsing to classify numbers

const KEYWORDS = {
  speed: ['km/h', 'mph', 'kmh', 'speed', 'velocity'],
  age: ['years old', 'age', 'aged'],
  price: ['€', '$', '£', 'price', 'cost'],
  quantity: ['children', 'items', 'pieces', 'count'],
  distance: ['km', 'miles', 'meters', 'distance']
};

export function findKeywords(text, match, contextWindow = 50) {
  // Extract context around match
  // Search for keywords in context
  // Return array of found keywords with their types
}
```

**Testing:**
1. Create `tests/content/context-analyzer.test.js`
2. Test cases:
   - `findKeywords("Car was driving 50 km/h", {startIndex: 20, ...})` should find "speed" keyword
   - `findKeywords("Price is €50", {startIndex: 10, ...})` should find "price" keyword
   - `findKeywords("No keywords here 50", {startIndex: 18, ...})` should return empty array
3. Write failing tests first
4. Implement
5. Make tests pass

**Commit:** `feat: implement keyword matching system for context analysis`

---

### Task 3.2: Implement Magnitude Classification

**Goal:** Classify numbers as small, medium, or large based on value.

**Files to Modify:**
- `content/context-analyzer.js`

**Steps:**
1. Create `classifyMagnitude(value)` function
2. Rules:
   - Small: 0-10
   - Medium: 11-100
   - Large: 101+
3. Return 'small' | 'medium' | 'large'

**Reference:**
- See `SPEC.md` section "Algorithms" → "Context Analysis Algorithm" → "Magnitude Classification"

**Testing:**
1. Add tests:
   - `classifyMagnitude(5)` should return `'small'`
   - `classifyMagnitude(50)` should return `'medium'`
   - `classifyMagnitude(500)` should return `'large'`
   - `classifyMagnitude(0)` should return `'small'`
   - `classifyMagnitude(100)` should return `'medium'`
   - `classifyMagnitude(101)` should return `'large'`
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement magnitude classification`

---

### Task 3.3: Implement Context Type Classifier

**Goal:** Determine the type of a number based on keywords and context.

**Files to Modify:**
- `content/context-analyzer.js`

**Steps:**
1. Create `analyzeContext(detectedNumber)` function
2. Use keyword matching to determine type
3. Calculate confidence score (0-1) based on:
   - Number of matching keywords
   - Proximity of keywords to number
   - Strength of keyword match
4. Return `NumberContext` object

**Reference:**
- See `SPEC.md` section "Data Structures" → `NumberContext`
- See `SPEC.md` section "Algorithms" → "Context Analysis Algorithm"

**Code Structure:**
```javascript
export function analyzeContext(detectedNumber) {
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
```

**Testing:**
1. Add tests:
   - `analyzeContext({value: 50, context: {fullText: "Speed 50 km/h"}, ...})` should return `{type: 'speed', confidence > 0, ...}`
   - `analyzeContext({value: 30, context: {fullText: "Age 30 years old"}, ...})` should return `{type: 'age', ...}`
   - `analyzeContext({value: 10, context: {fullText: "Just 10 here"}, ...})` should return `{type: 'general', ...}`
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement context type classifier`

---

### Task 3.4: Implement Basic Text Parsing for Edge Cases

**Goal:** Add basic parsing to catch context when keywords aren't present.

**Files to Modify:**
- `content/context-analyzer.js`

**Steps:**
1. Enhance `analyzeContext` to:
   - Extract surrounding words (3-5 before/after number)
   - Look for semantic indicators in those words
   - Use word patterns to infer context
   - Lower confidence score when using parsing vs keywords
2. Examples:
   - "driving" + number → speed context
   - "costs" + number → price context
   - "has" + number + "children" → quantity context

**Testing:**
1. Add tests:
   - `analyzeContext({value: 50, context: {fullText: "Car driving 50 fast"}, ...})` should infer speed context (lower confidence)
   - `analyzeContext({value: 100, context: {fullText: "It costs 100 dollars"}, ...})` should infer price context
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: add basic text parsing for context inference`

---

## Phase 4: Exaggeration Engine

### Task 4.1: Define Exaggeration Rules

**Goal:** Create the predefined exaggeration rules for different number types.

**Files to Create:**
- `content/exaggeration-engine.js`

**Steps:**
1. Create `EXAGGERATION_RULES` constant with rules from SPEC
2. Include rules for: speed, age, price, quantity, distance, general
3. Each rule should have: minMultiplier, maxMultiplier, maxValue (optional), magnitudeAdjustment

**Reference:**
- See `SPEC.md` section "Exaggeration Rules" → "Predefined Rules"
- See `SPEC.md` section "Data Structures" → `ExaggerationRule`

**Code Structure:**
```javascript
// ABOUTME: Applies exaggeration rules to numbers based on context
// ABOUTME: Uses predefined rules for common types with general fallback

export const EXAGGERATION_RULES = {
  speed: {
    minMultiplier: 2.0,
    maxMultiplier: 4.0,
    maxValue: 300,
    magnitudeAdjustment: {
      small: 0.5,
      medium: 0.2,
      large: -0.3
    }
  },
  // ... other rules
};
```

**Testing:**
1. Create `tests/content/exaggeration-engine.test.js`
2. Test cases:
   - `EXAGGERATION_RULES.speed.minMultiplier` should be `2.0`
   - `EXAGGERATION_RULES.age.maxValue` should be `120`
   - All rules should have required properties
2. Write tests first
3. Implement
4. Make tests pass

**Commit:** `feat: define exaggeration rules`

---

### Task 4.2: Implement Rule Selection

**Goal:** Select the appropriate exaggeration rule based on context.

**Files to Modify:**
- `content/exaggeration-engine.js`

**Steps:**
1. Create `selectRule(context)` function
2. Match context type to rule
3. If no match, return general rule
4. Return rule object

**Testing:**
1. Add tests:
   - `selectRule({type: 'speed', ...})` should return speed rule
   - `selectRule({type: 'unknown', ...})` should return general rule
   - `selectRule({type: 'age', ...})` should return age rule
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement rule selection`

---

### Task 4.3: Implement Multiplier Calculation

**Goal:** Calculate the exaggeration multiplier based on rule and magnitude.

**Files to Modify:**
- `content/exaggeration-engine.js`

**Steps:**
1. Create `calculateMultiplier(rule, magnitude, originalValue)` function
2. Formula:
   - Base multiplier: random between minMultiplier and maxMultiplier
   - Add magnitude adjustment
   - Result: `baseMultiplier + magnitudeAdjustment[magnitude]`
3. Use `Math.random()` for variation

**Reference:**
- See `SPEC.md` section "Algorithms" → "Exaggeration Algorithm" → "Multiplier Calculation"

**Testing:**
1. Add tests:
   - `calculateMultiplier(speedRule, 'small', 5)` should return value between 2.5 and 4.5 (2.0 + 0.5 = 2.5 min, 4.0 + 0.5 = 4.5 max)
   - `calculateMultiplier(ageRule, 'large', 80)` should return value between 1.3 and 2.3 (1.5 - 0.2 = 1.3 min, 2.5 - 0.2 = 2.3 max)
   - Test multiple times to verify randomness
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement multiplier calculation with magnitude adjustment`

---

### Task 4.4: Implement Value Constraints

**Goal:** Apply maximum value constraints and ensure believable results.

**Files to Modify:**
- `content/exaggeration-engine.js`

**Steps:**
1. Create `applyConstraints(result, rule)` function
2. If rule has `maxValue`, cap result at that value
3. Round to appropriate precision:
   - Integers for counts/quantities
   - Decimals for prices (preserve original decimal places)
4. Ensure result is positive

**Reference:**
- See `SPEC.md` section "Algorithms" → "Exaggeration Algorithm" → "Value Constraints"

**Testing:**
1. Add tests:
   - `applyConstraints(350, speedRule)` should return `300` (capped)
   - `applyConstraints(125, ageRule)` should return `120` (capped)
   - `applyConstraints(50.123, priceRule)` should preserve decimals appropriately
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement value constraints and rounding`

---

### Task 4.5: Implement Main Exaggeration Function

**Goal:** Create the main function that exaggerates a number based on context.

**Files to Modify:**
- `content/exaggeration-engine.js`

**Steps:**
1. Create `exaggerate(detectedNumber, context)` function
2. Flow:
   - Select rule based on context
   - Calculate multiplier
   - Calculate result: `originalValue * multiplier`
   - Apply constraints
   - Return exaggerated value

**Reference:**
- See `SPEC.md` section "Algorithms" → "Exaggeration Algorithm"

**Code Structure:**
```javascript
export function exaggerate(detectedNumber, context) {
  const rule = selectRule(context);
  const magnitude = context.magnitude;
  const multiplier = calculateMultiplier(rule, magnitude, detectedNumber.value);
  let result = detectedNumber.value * multiplier;
  result = applyConstraints(result, rule);
  return result;
}
```

**Testing:**
1. Add integration tests:
   - `exaggerate({value: 50}, {type: 'speed', magnitude: 'medium'})` should return value between 110 and 220 (50 * 2.2 to 50 * 4.2)
   - `exaggerate({value: 30}, {type: 'age', magnitude: 'medium'})` should return value between 48 and 78 (30 * 1.6 to 30 * 2.6), capped at 120
   - Test that results vary (randomness)
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement main exaggeration function`

---

## Phase 5: Formatting

### Task 5.1: Implement Format Preservation

**Goal:** Preserve the original formatting of numbers (commas, spaces, decimals).

**Files to Create:**
- `content/formatter.js`

**Steps:**
1. Create `preserveFormat(originalText, newValue)` function
2. Detect original format:
   - Decimal places count
   - Thousand separators (commas, spaces)
   - Leading/trailing spaces
3. Apply same format to new value

**Reference:**
- See `SPEC.md` section "Algorithms" → "Formatting Algorithm" → "Format Preservation"

**Code Structure:**
```javascript
// ABOUTME: Preserves formatting when replacing numbers
// ABOUTME: Handles units, currency, and written number conversions

export function preserveFormat(originalText, newValue) {
  // Detect decimal places
  // Detect thousand separators
  // Apply format to new value
  // Return formatted string
}
```

**Testing:**
1. Create `tests/content/formatter.test.js`
2. Test cases:
   - `preserveFormat("1,000", 3247)` should return `"3,247"`
   - `preserveFormat("12.99", 25.50)` should return `"25.50"` (preserve 2 decimals)
   - `preserveFormat("50", 148)` should return `"148"` (no formatting)
   - `preserveFormat("1 000", 3247)` should return `"3 247"` (preserve space separator)
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement format preservation`

---

### Task 5.2: Implement Unit and Currency Preservation

**Goal:** Preserve units and currency symbols when replacing numbers.

**Files to Modify:**
- `content/formatter.js`

**Steps:**
1. Create `preserveUnits(originalText, newValue)` function
2. Extract units/currency from original text:
   - Speed units: "km/h", "mph"
   - Currency: "€", "$", "£"
   - Distance units: "km", "miles", "meters"
   - Other units: "years", "months", etc.
3. Append units to new value with proper spacing

**Reference:**
- See `SPEC.md` section "Algorithms" → "Formatting Algorithm" → "Unit Preservation"

**Testing:**
1. Add tests:
   - `preserveUnits("50 km/h", 148)` should return `"148 km/h"`
   - `preserveUnits("€50", 127)` should return `"€127"`
   - `preserveUnits("12.99 euros", 25.50)` should return `"25.50 euros"`
   - `preserveUnits("30 years old", 65)` should return `"65 years old"`
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement unit and currency preservation`

---

### Task 5.3: Implement Written Number Conversion (Numeric → Written)

**Goal:** Convert numeric values to written form in the same language.

**Files to Modify:**
- `content/formatter.js`

**Steps:**
1. Create `convertToWritten(value, language)` function
2. Import English and Finnish dictionaries
3. Handle numbers 0-100, plus larger numbers
4. Handle compound numbers (e.g., 42 → "forty-two")
5. Return written form string

**Reference:**
- See `SPEC.md` section "Algorithms" → "Formatting Algorithm" → "Written Number Conversion"
- Use dictionaries from `data/english-numbers.js` and `data/finnish-numbers.js`

**Testing:**
1. Add tests:
   - `convertToWritten(5, 'en')` should return `"five"`
   - `convertToWritten(42, 'en')` should return `"forty-two"`
   - `convertToWritten(3, 'fi')` should return `"kolme"`
   - `convertToWritten(15, 'fi')` should return `"viisitoista"`
   - Handle edge cases: 0, 100, etc.
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement numeric to written number conversion`

---

### Task 5.4: Implement Written Number Conversion (Written → Numeric → Written)

**Goal:** Convert written numbers: written → numeric → exaggerated → written.

**Files to Modify:**
- `content/formatter.js`

**Steps:**
1. Create `convertWrittenNumber(originalWritten, newValue, language)` function
2. This is used when original is written form and result should also be written
3. Simply call `convertToWritten(newValue, language)`

**Testing:**
1. Add tests:
   - `convertWrittenNumber("three", 17, 'en')` should return `"seventeen"`
   - `convertWrittenNumber("kolme", 17, 'fi')` should return `"seitsemäntoista"`
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement written number conversion pipeline`

---

### Task 5.5: Implement Main Formatting Function

**Goal:** Create the main function that formats exaggerated numbers.

**Files to Modify:**
- `content/formatter.js`

**Steps:**
1. Create `formatNumber(detectedNumber, exaggeratedValue)` function
2. Flow:
   - If original was written, convert to written
   - If original was numeric, preserve format and units
   - Return formatted string

**Code Structure:**
```javascript
export function formatNumber(detectedNumber, exaggeratedValue) {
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
```

**Testing:**
1. Add integration tests:
   - `formatNumber({isWritten: false, originalText: "50 km/h", ...}, 148)` should return `"148 km/h"`
   - `formatNumber({isWritten: true, originalText: "three", language: 'en', ...}, 17)` should return `"seventeen"`
   - `formatNumber({isWritten: false, originalText: "€50", ...}, 127)` should return `"€127"`
2. Write failing tests first
3. Implement
4. Make tests pass

**Commit:** `feat: implement main formatting function`

---

## Phase 6: Integration

### Task 6.1: Integrate Components in Content Script

**Goal:** Wire together detector, analyzer, engine, and formatter in content script.

**Files to Modify:**
- `content/content-script.js`

**Steps:**
1. Import all modules:
   - `detectNumbers` from `number-detector.js`
   - `analyzeContext` from `context-analyzer.js`
   - `exaggerate` from `exaggeration-engine.js`
   - `formatNumber` from `formatter.js`
2. Create `processTextNode(textNode)` function that:
   - Detects numbers in text node
   - For each number: analyze context, exaggerate, format
   - Returns array of replacements to make
3. Don't actually replace yet, just return replacement data

**Reference:**
- See `SPEC.md` section "Component Responsibilities" → `content/content-script.js`

**Code Structure:**
```javascript
import { detectNumbers } from './number-detector.js';
import { analyzeContext } from './context-analyzer.js';
import { exaggerate } from './exaggeration-engine.js';
import { formatNumber } from './formatter.js';

function processTextNode(textNode) {
  const text = textNode.textContent;
  const detectedNumbers = detectNumbers(text);
  const replacements = [];
  
  for (const detected of detectedNumbers) {
    const context = analyzeContext(detected);
    const exaggeratedValue = exaggerate(detected, context);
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
```

**Testing:**
1. Create integration test:
   - Create a test HTML file with sample text
   - Load content script in test environment
   - Call `processTextNode` with text node
   - Verify replacements are calculated correctly
2. Write failing test first
3. Implement
4. Make test pass

**Commit:** `feat: integrate components in content script`

---

### Task 6.2: Implement DOM Text Replacement

**Goal:** Actually replace numbers in DOM text nodes.

**Files to Modify:**
- `content/content-script.js`

**Steps:**
1. Create `replaceInTextNode(textNode, replacements)` function
2. Handle multiple replacements in same text node (work backwards from end to preserve indices)
3. Use `textNode.textContent` manipulation or `splitText()` if needed
4. Replace text while preserving DOM structure

**Important:** Text node manipulation can be tricky. Research best practices for replacing text in DOM nodes while preserving structure.

**Testing:**
1. Create test:
   - Create DOM element with text: "Car was driving 50 km/h"
   - Call `replaceInTextNode` with replacement data
   - Verify text becomes "Car was driving 148 km/h" (or similar)
   - Test multiple numbers in same node
2. Write failing test first
3. Implement
4. Make test pass

**Commit:** `feat: implement DOM text replacement`

---

### Task 6.3: Implement Page Processing

**Goal:** Process all text nodes on a page.

**Files to Modify:**
- `content/content-script.js`

**Steps:**
1. Create `processPage()` function that:
   - Finds all text nodes in document body
   - Filters out text nodes in excluded elements (`<script>`, `<style>`, `<code>`, `<pre>`)
   - Processes each text node
   - Applies replacements
2. Call `processPage()` when script loads (if extension is enabled)

**Reference:**
- See `SPEC.md` section "Algorithms" → "Number Detection Algorithm" → "Exclusion Heuristics" for excluded elements

**Code Structure:**
```javascript
function getAllTextNodes(root) {
  const textNodes = [];
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        // Exclude script, style, code, pre elements
        const parent = node.parentElement;
        if (parent && ['SCRIPT', 'STYLE', 'CODE', 'PRE'].includes(parent.tagName)) {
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

function processPage() {
  const textNodes = getAllTextNodes(document.body);
  for (const textNode of textNodes) {
    const replacements = processTextNode(textNode);
    if (replacements.length > 0) {
      replaceInTextNode(textNode, replacements);
    }
  }
}
```

**Testing:**
1. Create test HTML page with various numbers
2. Load extension
3. Verify numbers are replaced
4. Verify excluded elements are not processed
2. Write test first (manual testing for now, E2E test later)
3. Implement
4. Test manually

**Commit:** `feat: implement page processing`

---

### Task 6.4: Implement Processed Node Tracking

**Goal:** Track which nodes have been processed to avoid re-processing.

**Files to Modify:**
- `content/content-script.js`

**Steps:**
1. Create `processedNodes` WeakSet to track processed nodes
2. Check if node is already processed before processing
3. Mark nodes as processed after processing
4. Use WeakSet to avoid memory leaks

**Testing:**
1. Test that processing same node twice doesn't double-replace
2. Test that WeakSet doesn't prevent garbage collection
3. Write test first
4. Implement
5. Make test pass

**Commit:** `feat: add processed node tracking`

---

### Task 6.5: Set Up MutationObserver for Dynamic Content

**Goal:** Monitor DOM changes and process new content.

**Files to Modify:**
- `content/content-script.js`

**Steps:**
1. Create MutationObserver that watches for:
   - Added nodes
   - Text content changes
2. Process new text nodes when they appear
3. Debounce observer callbacks to avoid performance issues
4. Only process if extension is enabled

**Reference:**
- MDN MutationObserver: https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver
- See `SPEC.md` section "Performance Considerations"

**Code Structure:**
```javascript
let observer;
let debounceTimer;

function debounceProcess() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    processPage();
  }, 100);
}

function setupMutationObserver() {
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
```

**Testing:**
1. Create test page with dynamic content loading
2. Load extension
3. Add content dynamically (e.g., via JavaScript)
4. Verify new numbers are processed
5. Test debouncing works (rapid changes only process once)
2. Manual testing first
3. Implement
4. Test

**Commit:** `feat: add MutationObserver for dynamic content`

---

### Task 6.6: Connect Content Script to Background State

**Goal:** Check extension state from background before processing.

**Files to Modify:**
- `content/content-script.js`
- `background/service-worker.js`

**Steps:**
1. In background: Store state in `chrome.storage.session` with tab ID as key
2. In content script: Query background for state using `chrome.runtime.sendMessage`
3. Only process if enabled
4. Listen for state change messages from background

**Reference:**
- Chrome Messaging: https://developer.chrome.com/docs/extensions/mv3/messaging/

**Code Structure:**
```javascript
// In content script
async function isExtensionEnabled() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({action: 'getState'}, (response) => {
      resolve(response?.enabled ?? true);
    });
  });
}

// In background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getState') {
    chrome.storage.session.get([`tab_${sender.tab.id}`], (result) => {
      sendResponse({enabled: result[`tab_${sender.tab.id}`] ?? true});
    });
    return true; // Keep channel open for async response
  }
});
```

**Testing:**
1. Test that processing only happens when enabled
2. Test that toggling updates processing
3. Test state persistence across page reloads (should reset per session)
2. Manual testing
3. Implement
4. Test

**Commit:** `feat: connect content script to background state`

---

## Phase 7: UI and Polish

### Task 7.1: Create Toolbar Icons (Enabled/Disabled States)

**Goal:** Create visual icons that show extension state.

**Files to Create/Modify:**
- `icons/icon-enabled-16.png`
- `icons/icon-enabled-48.png`
- `icons/icon-enabled-128.png`
- `icons/icon-disabled-16.png`
- `icons/icon-disabled-48.png`
- `icons/icon-disabled-128.png`

**Steps:**
1. Create two sets of icons (enabled and disabled states)
2. Use different colors/styles to distinguish states
3. Update manifest.json to reference default icon

**Testing:**
- Visual inspection: icons should be clear and distinguishable
- Load extension and verify icons appear correctly

**Commit:** `feat: add toolbar icons for enabled/disabled states`

---

### Task 7.2: Implement Icon State Updates

**Goal:** Update icon appearance based on extension state.

**Files to Modify:**
- `background/service-worker.js`

**Steps:**
1. Create `updateIcon(tabId, enabled)` function
2. Use `chrome.action.setIcon` to set appropriate icon
3. Call this function:
   - When extension is toggled
   - When tab is updated
   - On extension startup

**Reference:**
- Chrome Action API: https://developer.chrome.com/docs/extensions/reference/action/

**Code Structure:**
```javascript
function updateIcon(tabId, enabled) {
  const iconPath = enabled
    ? {
        16: 'icons/icon-enabled-16.png',
        48: 'icons/icon-enabled-48.png',
        128: 'icons/icon-enabled-128.png'
      }
    : {
        16: 'icons/icon-disabled-16.png',
        48: 'icons/icon-disabled-48.png',
        128: 'icons/icon-disabled-128.png'
      };
  
  chrome.action.setIcon({tabId, path: iconPath});
}
```

**Testing:**
1. Toggle extension
2. Verify icon changes
3. Reload page and verify icon state persists
4. Open new tab and verify default state

**Commit:** `feat: implement icon state updates`

---

### Task 7.3: Implement Toggle Functionality

**Goal:** Make clicking the icon toggle the extension on/off.

**Files to Modify:**
- `background/service-worker.js`
- `content/content-script.js`

**Steps:**
1. In background: On icon click, toggle state for current tab
2. Save state to `chrome.storage.session`
3. Update icon
4. Send message to content script to enable/disable
5. In content script: Listen for messages and:
   - If disabling: restore original text (need to track originals)
   - If enabling: process page

**Important:** To restore original text, we need to track original values. This is a significant addition. Consider:
- Storing original text in a data attribute on parent element
- Or storing a map of replacements

For now, simpler approach: when disabling, reload the page or don't support restoration (just stop processing new content).

**Simpler approach for v1:**
- When disabling: just stop processing new content
- When enabling: process the page
- Don't try to restore original text (YAGNI - we can add this later if needed)

**Testing:**
1. Click icon to disable
2. Verify new content is not processed
3. Click icon to enable
4. Verify page is processed
5. Add new content dynamically
6. Verify it's processed when enabled, not when disabled

**Commit:** `feat: implement toggle functionality`

---

### Task 7.4: Performance Optimization

**Goal:** Optimize processing for large pages.

**Files to Modify:**
- `content/content-script.js`

**Steps:**
1. Implement incremental processing:
   - Process text nodes in batches
   - Use `requestIdleCallback` or `setTimeout` to avoid blocking
2. Optimize regex patterns (pre-compile if possible)
3. Cache context analysis results for similar patterns
4. Limit processing to visible content initially (lazy processing)

**Reference:**
- See `SPEC.md` section "Performance Considerations"

**Testing:**
1. Test on large page (e.g., Wikipedia article)
2. Measure processing time
3. Verify page remains responsive
4. Check memory usage

**Commit:** `feat: optimize performance for large pages`

---

### Task 7.5: Cross-Browser Testing

**Goal:** Verify extension works in different Chromium browsers.

**Steps:**
1. Test in Chrome
2. Test in Edge
3. Test in Brave
4. Verify all features work
5. Document any browser-specific issues

**Testing:**
- Manual testing in each browser
- Verify all functionality works
- Check for console errors

**Commit:** `test: verify cross-browser compatibility`

---

## Phase 8: Testing and Refinement

### Task 8.1: End-to-End Testing on Real Websites

**Goal:** Test extension on various real websites.

**Steps:**
1. Test on news websites (lots of numbers)
2. Test on e-commerce sites (prices)
3. Test on blogs (mixed content)
4. Test on Finnish websites
5. Verify exclusions work (dates, times, etc.)
6. Document any issues found

**Testing:**
- Manual testing on 5-10 different websites
- Verify numbers are exaggerated appropriately
- Verify excluded content is not touched
- Verify no broken functionality

**Commit:** `test: end-to-end testing on real websites`

---

### Task 8.2: Test English and Finnish Content

**Goal:** Verify both languages work correctly.

**Steps:**
1. Create test pages with English content
2. Create test pages with Finnish content
3. Test written number detection in both languages
4. Test written number conversion in both languages
5. Verify context detection works for both languages

**Testing:**
- Create test HTML files with sample content
- Verify all features work in both languages
- Test edge cases (compound numbers, etc.)

**Commit:** `test: verify English and Finnish language support`

---

### Task 8.3: Verify Exclusion Heuristics

**Goal:** Ensure exclusion heuristics work correctly.

**Steps:**
1. Test date exclusion (various formats)
2. Test time exclusion
3. Test URL exclusion
4. Test ID exclusion
5. Test technical content exclusion
6. Verify no false positives (legitimate numbers excluded)
7. Verify no false negatives (excluded numbers processed)

**Testing:**
- Create test cases for each exclusion type
- Verify all work correctly
- Document any edge cases found

**Commit:** `test: verify exclusion heuristics`

---

### Task 8.4: Performance Testing

**Goal:** Ensure extension performs well on large pages.

**Steps:**
1. Test on very large pages (10,000+ text nodes)
2. Measure processing time
3. Measure memory usage
4. Test with rapid DOM changes
5. Verify no performance degradation over time

**Testing:**
- Use browser DevTools Performance tab
- Measure metrics
- Verify acceptable performance

**Commit:** `test: performance testing on large pages`

---

### Task 8.5: Bug Fixes and Refinement

**Goal:** Fix any bugs found during testing.

**Steps:**
1. Document all bugs found
2. Prioritize fixes
3. Fix bugs one at a time (TDD approach)
4. Test fixes
5. Commit each fix separately

**Testing:**
- For each bug:
  - Write test that reproduces bug
  - Fix bug
  - Verify test passes
  - Verify no regressions

**Commit:** `fix: [description of bug fix]` (one commit per bug)

---

## Testing Guidelines

### Unit Testing
- Each module should have comprehensive unit tests
- Test edge cases and error conditions
- Aim for high code coverage (80%+)
- Use descriptive test names
- Follow TDD: write test first, make it pass, refactor

### Integration Testing
- Test component interactions
- Test data flow between components
- Test error handling

### End-to-End Testing
- Test on real websites
- Test user workflows
- Test edge cases in real scenarios

### Test Structure
```
tests/
├── data/
│   ├── english-numbers.test.js
│   └── finnish-numbers.test.js
├── content/
│   ├── number-detector.test.js
│   ├── context-analyzer.test.js
│   ├── exaggeration-engine.test.js
│   └── formatter.test.js
└── integration/
    └── content-script.test.js
```

### Running Tests
- `npm test` - Run all tests
- `npm test -- --watch` - Watch mode
- `npm test -- [file]` - Run specific test file

---

## Commit Guidelines

### Commit Message Format
- `feat: [description]` - New feature
- `fix: [description]` - Bug fix
- `test: [description]` - Test addition/update
- `chore: [description]` - Maintenance task
- `refactor: [description]` - Code refactoring

### Commit Frequency
- Commit after each passing test suite
- Commit after each small feature completion
- Commit frequently (multiple times per hour is fine)
- Each commit should be a logical unit of work

### Commit Best Practices
- Write clear, descriptive commit messages
- One logical change per commit
- Don't commit broken code
- Don't commit test files without implementation (unless TDD step)

---

## Common Pitfalls and Solutions

### Pitfall: Text Node Replacement Breaks DOM
**Solution:** Use `splitText()` or work backwards from end of string to preserve indices.

### Pitfall: Processing Same Node Multiple Times
**Solution:** Use WeakSet to track processed nodes.

### Pitfall: Performance Issues on Large Pages
**Solution:** Process incrementally, use debouncing, lazy processing.

### Pitfall: Numbers in Excluded Contexts Still Processed
**Solution:** Improve exclusion heuristics, check parent elements.

### Pitfall: Written Numbers Not Detected
**Solution:** Check word boundaries, case sensitivity, dictionary completeness.

### Pitfall: Format Not Preserved
**Solution:** Carefully track original format and apply to new value.

---

## Resources and References

### Chrome Extension Documentation
- Manifest V3: https://developer.chrome.com/docs/extensions/mv3/
- Content Scripts: https://developer.chrome.com/docs/extensions/mv3/content_scripts/
- Service Workers: https://developer.chrome.com/docs/extensions/mv3/service_workers/
- Storage API: https://developer.chrome.com/docs/extensions/reference/storage/
- Messaging: https://developer.chrome.com/docs/extensions/mv3/messaging/

### JavaScript/DOM
- MDN Text Nodes: https://developer.mozilla.org/en-US/docs/Web/API/Text
- MutationObserver: https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver
- TreeWalker: https://developer.mozilla.org/en-US/docs/Web/API/TreeWalker

### Testing
- Jest Documentation: https://jestjs.io/docs/getting-started

### Project Documents
- `SPEC.md` - Full technical specification
- `AGENTS.md` - Development rules and guidelines

---

## Getting Help

If you get stuck:
1. Re-read the relevant section of `SPEC.md`
2. Check the reference documentation links
3. Review `AGENTS.md` for development guidelines
4. Write a test to clarify expected behavior
5. Break the problem into smaller pieces

Remember: TDD, DRY, YAGNI, frequent commits, small tasks.

