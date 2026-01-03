# Module System Update Implementation Plan

## Overview

This document provides a step-by-step plan to convert the Lapinlisä extension from CommonJS (`require()`/`module.exports`) to ES modules (`import`/`export`). Browser extensions don't support CommonJS in content scripts, so this conversion is required for the extension to function.

**Key Principles:**
- **TDD**: Write failing test → Make it pass → Refactor
- **DRY**: Don't Repeat Yourself - extract common patterns
- **YAGNI**: You Aren't Gonna Need It - only build what's needed now
- **Frequent Commits**: Commit after each passing test suite
- **Small Tasks**: Each task should take 15-30 minutes
- **Systematic Conversion**: Convert files in dependency order (dependencies first)

**Prerequisites:**
- Node.js installed (for testing tools)
- A Chromium browser (Chrome, Edge, or Brave)
- Basic knowledge of JavaScript ES modules (`import`/`export`)
- Understanding of CommonJS (`require()`/`module.exports`)

**Reference Documents:**
- `SPEC.md` - Full technical specification
- `AGENTS.md` - Development rules and guidelines
- `docs/plans/IMPLEMENTATION.md` - Original implementation plan

**Current State:**
- All files use CommonJS (`require()` and `module.exports`)
- Files are in `content/` and `data/` directories
- Tests use CommonJS
- `package.json` has `"type": "commonjs"`

**Target State:**
- All files use ES modules (`import` and `export`)
- Browser extension can load modules natively
- Tests work with ES modules
- No build step required (native browser support)

---

## Phase 1: Setup ES Modules Support

### Task 1.1: Update package.json for ES Modules

**Goal:** Configure the project to support ES modules.

**Files to Modify:**
- `package.json`

**Steps:**
1. Remove `"type": "commonjs"` from `package.json` (or change to `"type": "module"`)
2. Verify `package.json` still has test scripts

**Reference:**
- Node.js ES modules: https://nodejs.org/api/esm.html
- When `"type": "module"` is set, all `.js` files are treated as ES modules
- When `"type": "commonjs"` (or omitted), `.js` files are CommonJS
- We'll use `"type": "module"` to make all `.js` files ES modules

**Testing:**
- Run `npm test` - tests will likely fail (expected, we'll fix them)
- Verify no syntax errors in `package.json`

**Commit:** `chore: configure package.json for ES modules`

---

### Task 1.2: Update Jest Configuration for ES Modules

**Goal:** Configure Jest to work with ES modules.

**Files to Modify:**
- `jest.config.js`

**Steps:**
1. Convert `jest.config.js` to ES module format (use `export default` instead of `module.exports`)
2. Add `extensionsToTreatAsEsm: ['.js']` to tell Jest to treat `.js` files as ES modules
3. Add `transform: {}` to disable Babel transformation (we're using native ES modules)
4. Update `testEnvironment` if needed (keep as 'node' for now)

**Reference:**
- Jest ES modules: https://jestjs.io/docs/ecmascript-modules
- Jest config: https://jestjs.io/docs/configuration

**Example structure:**
```javascript
export default {
  testEnvironment: 'node',
  testMatch: ['**/*.test.js'],
  coverageDirectory: 'coverage/',
  extensionsToTreatAsEsm: ['.js'],
  transform: {}
};
```

**Testing:**
- Run `npm test` - tests will still fail (expected, files not converted yet)
- Verify Jest config loads without errors
- Check that Jest recognizes the config file

**Commit:** `chore: update jest config for ES modules`

---

## Phase 2: Convert Data Files (No Dependencies)

### Task 2.1: Convert english-numbers.js to ES Module

**Goal:** Convert the English numbers dictionary to ES module format.

**Files to Modify:**
- `data/english-numbers.js`

**Steps:**
1. Find all `module.exports = { ... }` statements
2. Replace with `export const` for each exported constant
3. Keep all the existing data structures unchanged
4. Keep the ABOUTME comments at the top

**Conversion Pattern:**
- `module.exports = { CONSTANT_NAME: value }` → `export const CONSTANT_NAME = value;`
- If there are multiple exports, convert each one separately

**Reference:**
- Current file: `data/english-numbers.js`
- Check what's exported: look for `module.exports` at the end of the file

**Testing:**
- Run `npm test` - tests importing this file will fail until we update them (expected)
- Manually verify the file syntax:
  - Open file in editor
  - Check for syntax errors (should be none)
  - Verify exports are correct

**Commit:** `refactor: convert english-numbers.js to ES module`

---

### Task 2.2: Convert finnish-numbers.js to ES Module

**Goal:** Convert the Finnish numbers dictionary to ES module format.

**Files to Modify:**
- `data/finnish-numbers.js`

**Steps:**
1. Follow the same pattern as Task 2.1
2. Find all `module.exports = { ... }` statements
3. Replace with `export const` for each exported constant
4. Keep all the existing data structures unchanged
5. Keep the ABOUTME comments at the top

**Conversion Pattern:**
- Same as Task 2.1: `module.exports = { CONSTANT_NAME: value }` → `export const CONSTANT_NAME = value;`

**Reference:**
- Current file: `data/finnish-numbers.js`
- Follow the same pattern as `english-numbers.js`

**Testing:**
- Run `npm test` - tests importing this file will fail until we update them (expected)
- Manually verify the file syntax (no errors)

**Commit:** `refactor: convert finnish-numbers.js to ES module`

---

## Phase 3: Convert Content Files (Dependency Order)

### Task 3.1: Convert number-detector.js to ES Module

**Goal:** Convert number detector to ES module and update its imports.

**Files to Modify:**
- `content/number-detector.js`

**Steps:**
1. Find all `require()` statements at the top
2. Convert to `import` statements:
   - `const { NAME } = require('./file.js')` → `import { NAME } from './file.js';`
   - `const { NAME: ALIAS } = require('./file.js')` → `import { NAME as ALIAS } from './file.js';`
3. Find `module.exports = { ... }` at the end
4. Convert to `export` statements:
   - `module.exports = { functionName }` → `export { functionName };`
   - Or use `export function functionName() { ... }` if functions are defined inline
5. Keep all function implementations unchanged
6. Keep all ABOUTME comments

**Conversion Pattern:**
- Imports: `const { X } = require('path')` → `import { X } from 'path';`
- Exports: `module.exports = { func }` → `export { func };`

**Reference:**
- Current file: `content/number-detector.js`
- Check what it imports from `data/` files
- Check what it exports (look for `module.exports`)

**Testing:**
- Run `npm test` - tests will fail until we update them (expected)
- Manually verify:
  - No syntax errors
  - All imports are correct
  - All exports are correct

**Commit:** `refactor: convert number-detector.js to ES module`

---

### Task 3.2: Convert context-analyzer.js to ES Module

**Goal:** Convert context analyzer to ES module format.

**Files to Modify:**
- `content/context-analyzer.js`

**Steps:**
1. Check if this file has any `require()` statements
   - If yes, convert them to `import` statements (same pattern as Task 3.1)
   - If no, skip this step
2. Find `module.exports = { ... }` at the end
3. Convert to `export` statements
4. Keep all function implementations unchanged
5. Keep all ABOUTME comments

**Conversion Pattern:**
- Same as Task 3.1

**Reference:**
- Current file: `content/context-analyzer.js`
- Check dependencies (what does it import?)

**Testing:**
- Run `npm test` - tests will fail until we update them (expected)
- Manually verify syntax

**Commit:** `refactor: convert context-analyzer.js to ES module`

---

### Task 3.3: Convert exaggeration-engine.js to ES Module

**Goal:** Convert exaggeration engine to ES module format.

**Files to Modify:**
- `content/exaggeration-engine.js`

**Steps:**
1. Check if this file has any `require()` statements
   - If yes, convert them to `import` statements
   - If no, skip this step
2. Find `module.exports = { ... }` at the end
3. Convert to `export` statements
4. Keep all function implementations unchanged
5. Keep all ABOUTME comments

**Conversion Pattern:**
- Same as previous tasks

**Reference:**
- Current file: `content/exaggeration-engine.js`

**Testing:**
- Run `npm test` - tests will fail until we update them (expected)
- Manually verify syntax

**Commit:** `refactor: convert exaggeration-engine.js to ES module`

---

### Task 3.4: Convert formatter.js to ES Module

**Goal:** Convert formatter to ES module and update its imports.

**Files to Modify:**
- `content/formatter.js`

**Steps:**
1. Find all `require()` statements at the top
2. Convert to `import` statements (this file likely imports from `data/` files)
3. Find `module.exports = { ... }` at the end
4. Convert to `export` statements
5. Keep all function implementations unchanged
6. Keep all ABOUTME comments

**Conversion Pattern:**
- Same as previous tasks
- Pay attention to imports from `../data/` files

**Reference:**
- Current file: `content/formatter.js`
- Check what it imports

**Testing:**
- Run `npm test` - tests will fail until we update them (expected)
- Manually verify syntax

**Commit:** `refactor: convert formatter.js to ES module`

---

### Task 3.5: Convert content-script.js to ES Module

**Goal:** Convert main content script to ES module and update its imports.

**Files to Modify:**
- `content/content-script.js`

**Steps:**
1. Find all `require()` statements at the top
2. Convert to `import` statements:
   - `const { func } = require('./file.js')` → `import { func } from './file.js';`
3. This file likely doesn't have `module.exports` (it's the entry point)
4. If it does have exports, convert them to `export`
5. Keep all function implementations unchanged
6. Keep all ABOUTME comments

**Conversion Pattern:**
- Same as previous tasks

**Reference:**
- Current file: `content/content-script.js`
- Check all imports from other content files

**Testing:**
- Run `npm test` - tests will fail until we update them (expected)
- Manually verify syntax
- **Important**: This file won't work in browser yet until manifest is updated (next phase)

**Commit:** `refactor: convert content-script.js to ES module`

---

## Phase 4: Update Manifest for ES Modules

### Task 4.1: Update manifest.json for ES Module Content Scripts

**Goal:** Configure manifest to load content scripts as ES modules.

**Files to Modify:**
- `manifest.json`

**Steps:**
1. Find the `content_scripts` section
2. Add `"type": "module"` to the content script configuration
3. Verify all JS files are still listed in correct dependency order:
   - Data files first (`data/english-numbers.js`, `data/finnish-numbers.js`)
   - Then content files in dependency order
   - Main script last (`content/content-script.js`)

**Reference:**
- Chrome Extension Manifest V3: https://developer.chrome.com/docs/extensions/mv3/manifest/content_scripts/
- ES modules in content scripts: https://developer.chrome.com/docs/extensions/mv3/content_scripts/#module-scripts

**Example structure:**
```json
"content_scripts": [{
  "matches": ["<all_urls>"],
  "js": [
    "data/english-numbers.js",
    "data/finnish-numbers.js",
    "content/number-detector.js",
    "content/context-analyzer.js",
    "content/exaggeration-engine.js",
    "content/formatter.js",
    "content/content-script.js"
  ],
  "type": "module",
  "run_at": "document_idle"
}]
```

**Testing:**
- Load extension in Chrome (chrome://extensions → Developer mode → Load unpacked)
- Check browser console for errors
- **Expected**: Should see no module-related errors (may see other errors if extension logic has issues, but module loading should work)
- Check extension management page for errors

**Commit:** `feat: configure manifest for ES module content scripts`

---

## Phase 5: Update Tests

### Task 5.1: Update number-detector.test.js for ES Modules

**Goal:** Convert test file to use ES module imports.

**Files to Modify:**
- `tests/content/number-detector.test.js`

**Steps:**
1. Find all `require()` statements at the top
2. Convert to `import` statements:
   - `const { func } = require('../content/file.js')` → `import { func } from '../../content/file.js';`
   - Pay attention to relative paths (tests are in `tests/content/`, so paths need `../../`)
3. Keep all test code unchanged
4. Keep all test descriptions and assertions

**Conversion Pattern:**
- `const { X } = require('../content/file.js')` → `import { X } from '../../content/file.js';`
- Paths: from `tests/content/` to `content/` is `../../content/`
- Paths: from `tests/content/` to `data/` is `../../data/`

**Reference:**
- Current test file: `tests/content/number-detector.test.js`
- Check what it imports

**Testing:**
- Run `npm test -- tests/content/number-detector.test.js`
- **Expected**: Tests should pass (if they were passing before)
- If tests fail, check:
  - Import paths are correct
  - Exported function names match
  - No syntax errors

**Commit:** `test: update number-detector tests for ES modules`

---

### Task 5.2: Update context-analyzer.test.js for ES Modules

**Goal:** Convert context analyzer tests to use ES module imports.

**Files to Modify:**
- `tests/content/context-analyzer.test.js`

**Steps:**
1. Find all `require()` statements
2. Convert to `import` statements (same pattern as Task 5.1)
3. Keep all test code unchanged

**Conversion Pattern:**
- Same as Task 5.1

**Reference:**
- Current test file: `tests/content/context-analyzer.test.js`

**Testing:**
- Run `npm test -- tests/content/context-analyzer.test.js`
- **Expected**: Tests should pass

**Commit:** `test: update context-analyzer tests for ES modules`

---

### Task 5.3: Update exaggeration-engine.test.js for ES Modules

**Goal:** Convert exaggeration engine tests to use ES module imports.

**Files to Modify:**
- `tests/content/exaggeration-engine.test.js`

**Steps:**
1. Find all `require()` statements
2. Convert to `import` statements (same pattern as Task 5.1)
3. Keep all test code unchanged

**Conversion Pattern:**
- Same as Task 5.1

**Reference:**
- Current test file: `tests/content/exaggeration-engine.test.js`

**Testing:**
- Run `npm test -- tests/content/exaggeration-engine.test.js`
- **Expected**: Tests should pass

**Commit:** `test: update exaggeration-engine tests for ES modules`

---

### Task 5.4: Update formatter.test.js for ES Modules

**Goal:** Convert formatter tests to use ES module imports.

**Files to Modify:**
- `tests/content/formatter.test.js`

**Steps:**
1. Find all `require()` statements
2. Convert to `import` statements (same pattern as Task 5.1)
3. Keep all test code unchanged
4. This test likely imports from both `content/` and `data/` directories

**Conversion Pattern:**
- Same as Task 5.1
- Pay attention to imports from `data/` files

**Reference:**
- Current test file: `tests/content/formatter.test.js`

**Testing:**
- Run `npm test -- tests/content/formatter.test.js`
- **Expected**: Tests should pass

**Commit:** `test: update formatter tests for ES modules`

---

## Phase 6: Verification and Testing

### Task 6.1: Run Full Test Suite

**Goal:** Verify all tests pass with ES modules.

**Files to Check:**
- All test files in `tests/`

**Steps:**
1. Run `npm test` to execute all tests
2. Verify all tests pass
3. If any tests fail:
   - Check error messages carefully
   - Verify import paths are correct
   - Verify exported names match imported names
   - Check for syntax errors
4. Fix any issues found

**Common Issues to Check:**
- Import paths (relative paths from test files)
- Export names don't match import names
- Missing exports
- Syntax errors in converted files

**Testing:**
- Run `npm test`
- **Expected**: All tests pass
- If tests fail, fix issues and re-run

**Commit:** `test: verify all tests pass with ES modules`

---

### Task 6.2: Manual Browser Testing

**Goal:** Verify the extension loads and works in a browser.

**Files to Check:**
- Extension in browser

**Steps:**
1. Load extension in Chrome:
   - Open `chrome://extensions`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the project root directory
2. Check for errors:
   - Look at extension management page for errors
   - Open browser console (F12) on any webpage
   - Check for module loading errors
3. Test basic functionality:
   - Navigate to a webpage with numbers
   - Check if extension processes numbers (if enabled)
   - Toggle extension on/off using toolbar icon
   - Check console for errors

**Expected Results:**
- Extension loads without errors
- No module-related errors in console
- Extension can be toggled on/off
- Numbers are processed (if extension logic is working)

**Common Issues:**
- Module not found errors → Check manifest file paths
- Syntax errors → Check converted files
- Import/export mismatches → Verify export names

**Testing:**
- Load extension and verify no errors
- Test on a simple webpage with numbers

**Commit:** `test: verify extension loads in browser`

---

### Task 6.3: Verify No CommonJS Remnants

**Goal:** Ensure no CommonJS code remains in the codebase. Systematically check ALL JavaScript files.

**Files to Check (Complete List):**

**Content Scripts:**
- `content/content-script.js`
- `content/number-detector.js`
- `content/context-analyzer.js`
- `content/exaggeration-engine.js`
- `content/formatter.js`

**Data Files:**
- `data/english-numbers.js`
- `data/finnish-numbers.js`

**Background:**
- `background/service-worker.js` (check if it uses modules - if not, no conversion needed)

**Configuration:**
- `jest.config.js` (should already be ES module)

**Test Files:**
- `tests/example.test.js`
- `tests/data/english-numbers.test.js`
- `tests/data/finnish-numbers.test.js`
- `tests/content/number-detector.test.js`
- `tests/content/context-analyzer.test.js`
- `tests/content/exaggeration-engine.test.js`
- `tests/content/formatter.test.js`

**Steps:**
1. **Systematically check each file** from the list above:
   - Open each file in your editor
   - Search for `require(` (case-sensitive)
   - Search for `module.exports` (case-sensitive)
   - Verify all imports use `import` syntax (not `require()`)
   - Verify all exports use `export` syntax (not `module.exports`)
   - Check both the beginning (imports) and end (exports) of each file

2. **Use grep to find any remaining CommonJS:**
   ```bash
   # Search for require statements (excluding node_modules and .git)
   find . -name "*.js" -not -path "./node_modules/*" -not -path "./.git/*" -exec grep -l "require(" {} \;
   
   # Search for module.exports (excluding node_modules and .git)
   find . -name "*.js" -not -path "./node_modules/*" -not -path "./.git/*" -exec grep -l "module.exports" {} \;
   ```

3. **Verify each file individually** (use this checklist):
   - [ ] `content/content-script.js` - uses `import` statements, no `require()` or `module.exports`
   - [ ] `content/number-detector.js` - uses `import` and `export`, no CommonJS
   - [ ] `content/context-analyzer.js` - uses `export`, no `module.exports`
   - [ ] `content/exaggeration-engine.js` - uses `export`, no `module.exports`
   - [ ] `content/formatter.js` - uses `import` and `export`, no CommonJS
   - [ ] `data/english-numbers.js` - uses `export const`, no `module.exports`
   - [ ] `data/finnish-numbers.js` - uses `export const`, no `module.exports`
   - [ ] `background/service-worker.js` - check if it uses modules (if not, no conversion needed)
   - [ ] `jest.config.js` - uses `export default`, no `module.exports`
   - [ ] `tests/example.test.js` - check if it needs imports (if standalone test, may not need conversion)
   - [ ] `tests/data/english-numbers.test.js` - uses `import`, no `require()`
   - [ ] `tests/data/finnish-numbers.test.js` - uses `import`, no `require()`
   - [ ] `tests/content/number-detector.test.js` - uses `import`, no `require()`
   - [ ] `tests/content/context-analyzer.test.js` - uses `import`, no `require()`
   - [ ] `tests/content/exaggeration-engine.test.js` - uses `import`, no `require()`
   - [ ] `tests/content/formatter.test.js` - uses `import`, no `require()`

3. **For each file found with CommonJS:**
   - Convert `require()` to `import` statements
   - Convert `module.exports` to `export` statements
   - Update import paths if needed (relative paths from each file)
   - Verify export names match import names

4. **Special cases:**
   - **Background service worker**: If it doesn't use any modules (no imports/exports), it doesn't need conversion. Service workers can use ES modules if needed, but if it's standalone code, leave it as is.
   - **Jest config**: Should already be ES module (`export default`)

5. **After conversion:**
   - Run `npm test` to verify tests still pass
   - Check for any syntax errors
   - Commit fixes

**Testing:**
- Run the grep commands above
- **Expected**: No `require(` or `module.exports` found in source files
- **Exception**: Background service worker may not need conversion if it doesn't use modules
- Manually verify each file from the list above uses ES modules

**Common Issues:**
- Files in comments or documentation mentioning CommonJS (these are fine)
- Background service worker that doesn't use modules (no conversion needed)
- Test files that weren't converted (need conversion)

**Commit:** `chore: remove remaining CommonJS code`

---

## Phase 7: Cleanup and Documentation

### Task 7.1: Update Documentation if Needed

**Goal:** Ensure documentation reflects ES module usage.

**Files to Check:**
- `SPEC.md` (if it mentions module system)
- `README.md` (if it exists)
- Any other documentation

**Steps:**
1. Search for mentions of `require()` or CommonJS in documentation
2. Update to reflect ES modules if needed
3. Add notes about ES module support if relevant

**Reference:**
- Check `SPEC.md` for any module system mentions

**Testing:**
- Read through documentation
- Verify it's accurate

**Commit:** `docs: update documentation for ES modules`

---

### Task 7.2: Final Verification

**Goal:** Do a final check that everything works.

**Steps:**
1. Run full test suite: `npm test`
2. Load extension in browser and verify no errors
3. Test extension functionality on a webpage
4. Check git status for any uncommitted changes
5. Verify all phases are complete

**Checklist:**
- [ ] All files converted to ES modules
- [ ] All tests pass
- [ ] Extension loads in browser without errors
- [ ] No CommonJS code remains
- [ ] All changes committed

**Testing:**
- Run `npm test` - all pass
- Load extension - no errors
- Test functionality - works as expected

**Commit:** `chore: final verification of ES module conversion`

---

## Summary

After completing all phases, the extension should:
- Use ES modules throughout (`import`/`export`)
- Load correctly in the browser without module errors
- All tests pass
- No CommonJS code remains

**Key Conversion Patterns:**
- `const { X } = require('./file.js')` → `import { X } from './file.js';`
- `module.exports = { func }` → `export { func };`
- `module.exports = { CONST: value }` → `export const CONST = value;`

**Important Notes:**
- Convert files in dependency order (dependencies first)
- Test after each conversion
- Commit frequently
- Check import paths carefully (especially in tests)
- Verify export names match import names

**If You Get Stuck:**
- Check error messages carefully - they often tell you exactly what's wrong
- Verify import/export names match exactly (case-sensitive)
- Check file paths are correct (relative paths from each file)
- Run tests after each conversion to catch issues early
- Check browser console for detailed error messages

