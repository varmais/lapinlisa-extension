# Lapinlisä Browser Extension - Technical Specification

## Overview

Lapinlisä is a Chromium browser extension that exaggerates numbers on web pages. It replaces both numeric values (e.g., "50") and written numbers (e.g., "three") with contextually exaggerated values that are "just too much to be unbelievable, but not obviously fake."

## Architecture

### Extension Structure

```
lapinlisa-extension/
├── manifest.json
├── background/
│   └── service-worker.js
├── content/
│   ├── content-script.js
│   ├── number-detector.js
│   ├── context-analyzer.js
│   ├── exaggeration-engine.js
│   └── formatter.js
├── popup/
│   └── popup.html (optional, for future use)
├── icons/
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── data/
    ├── english-numbers.js
    └── finnish-numbers.js
```

### Component Responsibilities

#### manifest.json
- Defines extension metadata
- Declares content script permissions
- Sets up background service worker
- Defines browser action (toolbar icon)

#### background/service-worker.js
- Manages extension state (enabled/disabled per tab)
- Handles toolbar icon clicks
- Updates icon appearance based on state
- Stores state in session storage (per browser session only)

#### content/content-script.js
- Main entry point for content script
- Initializes number processing on page load
- Sets up MutationObserver for dynamic content
- Coordinates between detector, analyzer, engine, and formatter
- Manages processed node tracking to avoid re-processing

#### content/number-detector.js
- Detects numeric patterns (integers, decimals, percentages)
- Detects written numbers in English and Finnish
- Excludes dates, years, phone numbers, URLs, IDs, times
- Returns detected numbers with their positions and context

#### content/context-analyzer.js
- Analyzes surrounding text to determine number type
- Uses keyword matching for common patterns
- Performs basic parsing for edge cases
- Classifies numbers into types: speed, age, price, quantity, distance, general

#### content/exaggeration-engine.js
- Applies predefined exaggeration rules for common types
- Implements general fallback algorithm
- Generates random variation within defined ranges
- Considers magnitude when calculating exaggeration

#### content/formatter.js
- Preserves original formatting (commas, spaces, decimals)
- Handles units and currency symbols
- Converts between written and numeric forms
- Maintains case and punctuation

#### data/english-numbers.js
- Dictionary mapping written numbers to numeric values (one→1, two→2, etc.)
- Reverse mapping for numeric to written conversion
- Handles special cases (first, second, third, etc.)

#### data/finnish-numbers.js
- Dictionary mapping written numbers to numeric values (yksi→1, kaksi→2, etc.)
- Reverse mapping for numeric to written conversion
- Handles Finnish grammatical forms

## Data Structures

### DetectedNumber
```javascript
{
  value: number,              // Numeric value (e.g., 50)
  originalText: string,       // Original text (e.g., "50" or "fifty")
  isWritten: boolean,         // true if written form, false if numeric
  language: 'en' | 'fi',      // Language of the number
  position: {                 // Position in DOM
    node: Node,               // Text node containing the number
    startOffset: number,      // Character offset within node
    endOffset: number         // Character offset within node
  },
  context: {                  // Surrounding context
    before: string,           // Text before (3-5 words)
    after: string,            // Text after (3-5 words)
    fullText: string          // Full text of containing element
  }
}
```

### NumberContext
```javascript
{
  type: 'speed' | 'age' | 'price' | 'quantity' | 'distance' | 'general',
  confidence: number,         // 0-1 confidence score
  keywords: string[],         // Keywords that influenced classification
  magnitude: 'small' | 'medium' | 'large'  // Based on value
}
```

### ExaggerationRule
```javascript
{
  type: string,               // Number type this rule applies to
  minMultiplier: number,      // Minimum exaggeration multiplier
  maxMultiplier: number,      // Maximum exaggeration multiplier
  maxValue?: number,          // Optional maximum result value
  magnitudeAdjustment: {      // Adjustments based on magnitude
    small: number,            // Additional multiplier for small numbers
    medium: number,           // Additional multiplier for medium numbers
    large: number             // Additional multiplier for large numbers
  }
}
```

## Algorithms

### Number Detection Algorithm

1. **Numeric Detection**
   - Use regex to find numeric patterns: `/\d+([.,]\d+)?/g`
   - Filter out matches in excluded contexts (dates, times, URLs, etc.)
   - Extract surrounding context (3-5 words before/after)

2. **Written Number Detection**
   - Scan text for written number words from dictionaries
   - Match against word lists (English and Finnish)
   - Extract surrounding context

3. **Exclusion Heuristics**
   - Dates: Patterns like "2024", "Jan 15", "15/01/2024"
   - Times: Patterns like "3:45 PM", "14:30"
   - Phone numbers: Patterns with country codes, area codes
   - URLs: Text within `<a href>` tags or URL patterns
   - IDs: Patterns like "ID: 12345", "id=123"
   - Technical identifiers: Numbers in `<code>`, `<pre>`, script tags

### Context Analysis Algorithm

1. **Keyword Matching**
   - Check for speed indicators: "km/h", "mph", "kmh", "speed", "velocity"
   - Check for age indicators: "years old", "age", "aged"
   - Check for price indicators: currency symbols, "price", "cost", "€", "$", "£"
   - Check for quantity indicators: "children", "items", "pieces", "count"
   - Check for distance indicators: "km", "miles", "meters", "distance"

2. **Basic Parsing**
   - Extract surrounding words (3-5 before/after)
   - Look for semantic indicators in context
   - Calculate confidence score based on keyword matches

3. **Magnitude Classification**
   - Small: 0-10
   - Medium: 11-100
   - Large: 101+

### Exaggeration Algorithm

1. **Rule Selection**
   - Match detected context type to predefined rule
   - If no match, use general fallback rule

2. **Multiplier Calculation**
   - Base multiplier from rule range
   - Apply magnitude adjustment
   - Add random variation within range
   - Formula: `result = original * (baseMultiplier + magnitudeAdjustment + randomVariation)`

3. **Value Constraints**
   - Apply maximum value if defined in rule
   - Ensure result is within believable range for context type
   - Round to appropriate precision (integers for counts, decimals for prices)

4. **Random Variation**
   - Generate random value within min/max multiplier range
   - Use seeded random for same context (optional, but we're using true random per requirements)

### Formatting Algorithm

1. **Format Preservation**
   - Detect original format (commas, spaces, decimals)
   - Preserve decimal places count
   - Preserve thousand separators

2. **Unit Preservation**
   - Extract units from original text (km/h, €, etc.)
   - Append units to exaggerated value
   - Maintain spacing between number and unit

3. **Written Number Conversion**
   - Convert written number to numeric
   - Apply exaggeration
   - Convert back to written form in same language
   - Preserve grammatical context when possible

## Exaggeration Rules

### Predefined Rules

```javascript
const EXAGGERATION_RULES = {
  speed: {
    minMultiplier: 2.0,
    maxMultiplier: 4.0,
    maxValue: 300,  // km/h
    magnitudeAdjustment: {
      small: 0.5,   // Small speeds get more exaggeration
      medium: 0.2,
      large: -0.3   // Large speeds get less exaggeration
    }
  },
  age: {
    minMultiplier: 1.5,
    maxMultiplier: 2.5,
    maxValue: 120,  // years
    magnitudeAdjustment: {
      small: 0.3,
      medium: 0.1,
      large: -0.2
    }
  },
  price: {
    minMultiplier: 2.0,
    maxMultiplier: 3.5,
    magnitudeAdjustment: {
      small: 0.8,
      medium: 0.3,
      large: 0.1
    }
  },
  quantity: {
    minMultiplier: 2.5,
    maxMultiplier: 5.0,
    maxValue: 50,  // for things like children
    magnitudeAdjustment: {
      small: 1.0,
      medium: 0.5,
      large: 0.2
    }
  },
  distance: {
    minMultiplier: 2.0,
    maxMultiplier: 4.0,
    magnitudeAdjustment: {
      small: 0.5,
      medium: 0.2,
      large: 0.0
    }
  },
  general: {
    minMultiplier: 1.8,
    maxMultiplier: 3.0,
    magnitudeAdjustment: {
      small: 0.6,
      medium: 0.2,
      large: 0.0
    }
  }
};
```

## Implementation Plan

### Phase 1: Foundation
1. Set up project structure
2. Create manifest.json with basic configuration
3. Implement background service worker with state management
4. Create toolbar icon assets
5. Set up basic content script injection

### Phase 2: Number Detection
1. Implement numeric pattern detection
2. Create English written number dictionary
3. Create Finnish written number dictionary
4. Implement written number detection
5. Implement exclusion heuristics (dates, times, URLs, etc.)
6. Write tests for detection accuracy

### Phase 3: Context Analysis
1. Implement keyword matching system
2. Create context type classifiers
3. Implement basic text parsing
4. Implement magnitude classification
5. Write tests for context detection

### Phase 4: Exaggeration Engine
1. Implement predefined exaggeration rules
2. Implement general fallback algorithm
3. Add random variation generation
4. Implement magnitude-based adjustments
5. Write tests for exaggeration calculations

### Phase 5: Formatting
1. Implement format preservation
2. Implement unit/currency preservation
3. Implement written number conversion (numeric → written)
4. Implement written number conversion (written → numeric → written)
5. Write tests for formatting preservation

### Phase 6: Integration
1. Integrate all components in content script
2. Implement DOM processing and replacement
3. Set up MutationObserver for dynamic content
4. Implement processed node tracking
5. Handle edge cases and error scenarios

### Phase 7: UI and Polish
1. Create toolbar icons (enabled/disabled states)
2. Implement icon click handler
3. Test toggle functionality
4. Performance optimization
5. Cross-browser testing (Chrome, Edge, Brave, etc.)

### Phase 8: Testing and Refinement
1. End-to-end testing on various websites
2. Test with English and Finnish content
3. Verify exclusion heuristics work correctly
4. Performance testing on large pages
5. Bug fixes and refinement

## Testing Strategy

### Unit Tests
- Number detection accuracy
- Context classification accuracy
- Exaggeration calculations
- Format preservation
- Written number conversions

### Integration Tests
- Full processing pipeline
- DOM replacement accuracy
- Dynamic content handling
- State management

### End-to-End Tests
- Real website testing
- Multiple language support
- Performance on large pages
- Edge case handling

## Performance Considerations

1. **Incremental Processing**: Process pages in chunks to avoid blocking
2. **Node Tracking**: Mark processed nodes to avoid re-processing
3. **Efficient Regex**: Use optimized patterns for number detection
4. **Lazy Processing**: Only process visible content initially
5. **Debouncing**: Debounce MutationObserver callbacks for rapid DOM changes

## Security and Privacy

1. **No Data Collection**: Extension doesn't collect or transmit any data
2. **Local Processing Only**: All processing happens in browser
3. **Minimal Permissions**: Only request necessary permissions
4. **No External Dependencies**: Avoid external libraries that could introduce vulnerabilities

## Future Considerations (YAGNI - Not for initial implementation)

- Per-domain enable/disable settings
- Custom exaggeration rules
- Additional language support
- User-configurable multipliers
- Visual indicators (if requested later)

