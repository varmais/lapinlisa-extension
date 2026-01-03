# Extension Bundling Setup Plan

## Overview

This document provides a step-by-step plan to set up a build system that bundles the Lapinlisä extension into a distributable format that browsers can load. The bundling process will combine ES modules into single files, optimize code, and prepare the extension for distribution.

**Key Principles:**
- **TDD**: Test the bundled extension works correctly
- **DRY**: Don't Repeat Yourself - reuse build configuration
- **YAGNI**: You Aren't Gonna Need It - only build what's needed now
- **Frequent Commits**: Commit after each working build step
- **Small Tasks**: Each task should take 15-30 minutes

**Prerequisites:**
- Node.js installed (for build tools)
- A Chromium browser (Chrome, Edge, or Brave) for testing
- Basic knowledge of JavaScript bundlers (webpack, rollup, esbuild, etc.)

**Reference Documents:**
- `SPEC.md` - Full technical specification
- `AGENTS.md` - Development rules and guidelines
- `docs/plans/IMPLEMENTATION.md` - Original implementation plan
- `docs/plans/MODULE_SYSTEM_UPDATE.md` - ES module conversion plan

**Current State:**
- Extension uses ES modules natively (`import`/`export`)
- Content scripts have multiple module dependencies
- Background service worker is standalone (no imports)
- All files are in source format (not minified/bundled)

**Target State:**
- Bundled content script (single file with all dependencies)
- Bundled background service worker (if needed)
- Minified and optimized code
- Distribution-ready structure in `dist/` directory
- Build scripts in `package.json`
- Source maps for debugging (optional)

---

## Phase 1: Choose and Setup Bundler

### Task 1.1: Evaluate Bundler Options

**Goal:** Choose an appropriate bundler for the extension.

**Options to Consider:**
- **esbuild**: Fast, simple, good for small projects, supports ES modules natively
- **rollup**: Good for libraries, tree-shaking, ES module support
- **webpack**: Feature-rich, widely used, more complex configuration
- **vite**: Modern, fast, good developer experience

**Recommendation:** esbuild for simplicity and speed, or rollup for better tree-shaking.

**Files to Review:**
- Current module structure (`content/`, `data/`, `background/`)
- Dependencies between modules
- Size of codebase

**Decision Criteria:**
- Ease of setup and configuration
- ES module support
- Build speed
- Output size optimization
- Source map support

**Testing:**
- No code changes yet - just research and decision

**Commit:** `docs: add bundler evaluation notes` (optional, if documenting decision)

---

### Task 1.2: Install Bundler and Dependencies

**Goal:** Install the chosen bundler and necessary plugins.

**Files to Modify:**
- `package.json`

**Steps:**
1. Choose bundler (recommended: esbuild for simplicity)
2. Install bundler as dev dependency:
   ```bash
   npm install --save-dev esbuild
   ```
3. If using esbuild, no additional plugins needed for basic bundling
4. If using rollup, install rollup and plugins:
   ```bash
   npm install --save-dev rollup @rollup/plugin-node-resolve @rollup/plugin-commonjs
   ```

**Reference:**
- esbuild: https://esbuild.github.io/
- rollup: https://rollupjs.org/

**Testing:**
- Run `npm install` to verify dependencies install correctly
- Check `node_modules/` contains bundler

**Commit:** `chore: add bundler dependencies`

---

## Phase 2: Create Build Configuration

### Task 2.1: Create Build Script for Content Script

**Goal:** Create a build script that bundles the content script and its dependencies.

**Files to Create:**
- `build.js` (or use bundler config file)
- Or add scripts to `package.json`

**Steps:**
1. Create build script that:
   - Bundles `content/content-script.js` and all its imports
   - Resolves ES module imports
   - Outputs to `dist/content/content-script.js`
   - Generates source maps (optional, for debugging)

**Example with esbuild (build.js):**
```javascript
import { build } from 'esbuild';
import { readFileSync } from 'fs';

// Build content script
await build({
  entryPoints: ['content/content-script.js'],
  bundle: true,
  outfile: 'dist/content/content-script.js',
  format: 'esm',
  platform: 'browser',
  sourcemap: true,
  minify: false, // Start with false for debugging
});
```

**Example with rollup (rollup.config.js):**
```javascript
export default {
  input: 'content/content-script.js',
  output: {
    file: 'dist/content/content-script.js',
    format: 'es',
    sourcemap: true
  }
};
```

**Reference:**
- esbuild API: https://esbuild.github.io/api/
- rollup config: https://rollupjs.org/configuration-options/

**Testing:**
- Run build script manually
- Verify `dist/content/content-script.js` is created
- Check file contains bundled code
- Verify no syntax errors in output

**Commit:** `feat: add content script bundling`

---

### Task 2.2: Handle Background Service Worker

**Goal:** Bundle background service worker if it has dependencies, or copy it if standalone.

**Files to Check:**
- `background/service-worker.js`

**Steps:**
1. Check if service worker has any `import` statements
2. If it has imports:
   - Create build script for service worker
   - Bundle it to `dist/background/service-worker.js`
3. If it's standalone (no imports):
   - Copy it to `dist/background/service-worker.js`
   - Or include in build script as a simple copy step

**Example (if standalone, using Node.js):**
```javascript
import { copyFileSync, mkdirSync } from 'fs';
import { dirname } from 'path';

mkdirSync('dist/background', { recursive: true });
copyFileSync('background/service-worker.js', 'dist/background/service-worker.js');
```

**Testing:**
- Run build script
- Verify `dist/background/service-worker.js` exists
- Check file content matches source (if copied)
- Or verify bundled code works (if bundled)

**Commit:** `feat: add background service worker bundling/copying`

---

### Task 2.3: Copy Static Assets

**Goal:** Copy manifest.json, icons, and other static files to dist directory.

**Files to Create/Modify:**
- Build script (add copy steps)

**Steps:**
1. Create `dist/` directory structure:
   - `dist/icons/`
   - `dist/` (root for manifest.json)
2. Copy files:
   - `manifest.json` → `dist/manifest.json`
   - All files from `icons/` → `dist/icons/`
3. Update manifest.json paths if needed:
   - Content script path: `content/content-script.js` → `content/content-script.js` (should work if structure matches)
   - Background path: `background/service-worker.js` → `background/service-worker.js`
   - Icon paths: `icons/...` → `icons/...` (should work if copied)

**Example (using Node.js fs):**
```javascript
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

// Copy manifest
copyFileSync('manifest.json', 'dist/manifest.json');

// Copy icons directory
function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src);
  for (const entry of entries) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    if (statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}
copyDir('icons', 'dist/icons');
```

**Reference:**
- Node.js fs module: https://nodejs.org/api/fs.html

**Testing:**
- Run build script
- Verify all files copied to `dist/`
- Check file structure matches source
- Verify no files missing

**Commit:** `feat: add static asset copying to build`

---

## Phase 3: Update Manifest for Bundled Files

### Task 3.1: Verify Manifest Paths

**Goal:** Ensure manifest.json paths point to bundled files correctly.

**Files to Check:**
- `dist/manifest.json` (copied from source)
- Source `manifest.json` (may need updates)

**Steps:**
1. Check `dist/manifest.json`:
   - `content_scripts[0].js` should point to `content/content-script.js`
   - `background.service_worker` should point to `background/service-worker.js`
   - Icon paths should be `icons/...`
2. Verify paths are relative to `dist/` directory
3. If using ES modules, ensure `"type": "module"` is still present in content_scripts
4. For background, if bundled as ES module, ensure `"type": "module"` is present

**Current manifest structure:**
```json
{
  "content_scripts": [{
    "js": ["content/content-script.js"],
    "type": "module"
  }],
  "background": {
    "type": "module",
    "service_worker": "background/service-worker.js"
  }
}
```

**Note:** If bundling creates a single file, the paths should still work as long as the directory structure is preserved.

**Testing:**
- Load extension from `dist/` directory in Chrome
- Check browser console for errors
- Verify extension loads without module errors

**Commit:** `feat: verify manifest paths for bundled extension`

---

## Phase 4: Add Build Scripts to package.json

### Task 4.1: Add Build and Clean Scripts

**Goal:** Add npm scripts for building and cleaning the dist directory.

**Files to Modify:**
- `package.json`

**Steps:**
1. Add build script:
   ```json
   "scripts": {
     "build": "node build.js",
     "build:watch": "node build.js --watch",
     "clean": "rm -rf dist",
     "prebuild": "npm run clean"
   }
   ```
2. Or if using rollup directly:
   ```json
   "scripts": {
     "build": "rollup -c",
     "build:watch": "rollup -c --watch",
     "clean": "rm -rf dist"
   }
   ```

**Reference:**
- npm scripts: https://docs.npmjs.com/cli/v8/using-npm/scripts

**Testing:**
- Run `npm run clean` - should remove `dist/` directory
- Run `npm run build` - should create `dist/` with all files
- Verify no errors in output

**Commit:** `feat: add build and clean scripts to package.json`

---

## Phase 5: Test Bundled Extension

### Task 5.1: Load and Test Bundled Extension

**Goal:** Verify the bundled extension works correctly in the browser.

**Files to Check:**
- Extension in browser

**Steps:**
1. Build extension: `npm run build`
2. Load extension in Chrome:
   - Open `chrome://extensions`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select `dist/` directory (not project root)
3. Check for errors:
   - Extension management page (should show no errors)
   - Browser console (F12) on any webpage
   - Service worker console (chrome://extensions → Extension details → Service worker → Inspect)
4. Test basic functionality:
   - Navigate to a webpage with numbers
   - Verify numbers are detected and exaggerated
   - Toggle extension on/off using toolbar icon
   - Check that state persists

**Expected Results:**
- Extension loads without errors
- No module loading errors in console
- Numbers are processed correctly
- Toggle functionality works

**Common Issues:**
- Module not found errors → Check bundle output includes all dependencies
- Path errors → Verify manifest paths are correct
- Syntax errors → Check bundle output for issues

**Testing:**
- Load extension and verify it works
- Test on multiple webpages
- Test toggle functionality

**Commit:** `test: verify bundled extension works in browser`

---

### Task 5.2: Compare Bundled vs Unbundled

**Goal:** Ensure bundled extension behaves identically to unbundled version.

**Files to Check:**
- Both versions of extension

**Steps:**
1. Load unbundled extension (from project root)
2. Test on a sample webpage
3. Note behavior and any console output
4. Load bundled extension (from `dist/`)
5. Test on same webpage
6. Compare:
   - Number detection results
   - Exaggeration values
   - Toggle behavior
   - Console errors/warnings

**Testing:**
- Side-by-side comparison
- Verify identical behavior
- Document any differences (should be none)

**Commit:** `test: compare bundled vs unbundled extension behavior`

---

## Phase 6: Optimization (Optional)

### Task 6.1: Enable Minification

**Goal:** Minify bundled code to reduce file size.

**Files to Modify:**
- Build script

**Steps:**
1. Enable minification in bundler config
2. For esbuild: set `minify: true`
3. For rollup: use `rollup-plugin-terser` or similar
4. Rebuild and test
5. Compare file sizes before/after

**Testing:**
- Run `npm run build`
- Check file sizes in `dist/`
- Load extension and verify it still works
- Test functionality to ensure minification didn't break anything

**Commit:** `feat: enable minification in build`

---

### Task 6.2: Add Source Maps (Optional)

**Goal:** Add source maps for easier debugging of bundled code.

**Files to Modify:**
- Build script

**Steps:**
1. Enable source map generation in bundler
2. For esbuild: set `sourcemap: true` (or `'inline'` for inline maps)
3. For rollup: set `sourcemap: true` in output config
4. Verify `.map` files are generated
5. Test debugging in browser DevTools

**Testing:**
- Build and check for `.map` files
- Load extension and set breakpoint in source
- Verify source maps work in DevTools

**Commit:** `feat: add source maps to build`

---

## Phase 7: Distribution Preparation

### Task 7.1: Create Distribution Package

**Goal:** Create a zip file ready for Chrome Web Store or manual distribution.

**Files to Create:**
- Build script addition or separate script

**Steps:**
1. Add script to create zip file:
   ```json
   "scripts": {
     "package": "npm run build && cd dist && zip -r ../lapinlisa-extension.zip ."
   }
   ```
2. Or use a Node.js script with `archiver` package:
   ```javascript
   import archiver from 'archiver';
   import { createWriteStream } from 'fs';
   
   const output = createWriteStream('lapinlisa-extension.zip');
   const archive = archiver('zip');
   
   archive.pipe(output);
   archive.directory('dist/', false);
   await archive.finalize();
   ```

**Reference:**
- archiver package: https://www.npmjs.com/package/archiver

**Testing:**
- Run `npm run package`
- Verify zip file is created
- Extract zip and verify contents
- Load extension from extracted zip

**Commit:** `feat: add package script for distribution`

---

### Task 7.2: Update .gitignore

**Goal:** Ensure build artifacts are not committed to git.

**Files to Modify:**
- `.gitignore`

**Steps:**
1. Add to `.gitignore`:
   ```
   dist/
   *.zip
   *.crx
   build/
   ```
2. Verify `dist/` is ignored

**Testing:**
- Run `git status` after build
- Verify `dist/` doesn't appear in untracked files

**Commit:** `chore: update .gitignore for build artifacts`

---

## Phase 8: Documentation

### Task 8.1: Document Build Process

**Goal:** Add README section or build documentation.

**Files to Create/Modify:**
- `README.md` or `docs/BUILD.md`

**Steps:**
1. Document build commands:
   - `npm run build` - Build extension
   - `npm run clean` - Clean dist directory
   - `npm run package` - Create distribution zip
2. Document requirements:
   - Node.js version
   - Dependencies
3. Document output:
   - What gets created in `dist/`
   - How to load bundled extension
4. Document troubleshooting:
   - Common build errors
   - How to debug bundled code

**Testing:**
- Follow documentation to build extension
- Verify instructions are clear and complete

**Commit:** `docs: add build process documentation`

---

## Verification Checklist

After completing all phases, verify:

- [ ] `npm run build` creates `dist/` directory
- [ ] `dist/` contains all necessary files:
  - [ ] `manifest.json`
  - [ ] `content/content-script.js` (bundled)
  - [ ] `background/service-worker.js`
  - [ ] All icon files
- [ ] Extension loads from `dist/` without errors
- [ ] Extension functions identically to unbundled version
- [ ] Build scripts work correctly
- [ ] `.gitignore` excludes build artifacts
- [ ] Documentation is complete

---

## Notes

- **ES Modules in Bundles**: Chrome extensions support ES modules in content scripts, so the bundled output should maintain ES module format (`format: 'esm'` in esbuild/rollup).

- **Background Service Worker**: If the service worker doesn't have imports, it can be copied as-is. If it has imports, it needs bundling.

- **Source Maps**: Useful for debugging but increase file size. Consider making them optional or only for development builds.

- **Minification**: Reduces file size but makes debugging harder. Consider separate dev/prod builds.

- **Testing**: Always test the bundled extension thoroughly - bundling can sometimes introduce subtle issues.

---

## Troubleshooting

### Common Issues

1. **Module not found errors**:
   - Check bundle includes all dependencies
   - Verify import paths are correct
   - Check bundler resolves modules correctly

2. **Extension won't load**:
   - Verify manifest.json paths are correct
   - Check for syntax errors in bundled code
   - Verify all required files are in `dist/`

3. **Functionality broken**:
   - Compare bundled vs unbundled behavior
   - Check for minification issues
   - Verify source maps if using them

4. **Build script errors**:
   - Check Node.js version compatibility
   - Verify all dependencies installed
   - Check bundler configuration

