# Build Documentation

## Overview

This document describes how to build and package the Lapinlisä browser extension for distribution.

## Prerequisites

- Node.js (version 14 or higher recommended)
- npm (comes with Node.js)

## Build Commands

### Build Extension

Build the extension into the `dist/` directory:

```bash
npm run build
```

This command:
- Cleans the `dist/` directory (via `prebuild` hook)
- Bundles the content script and all dependencies
- Copies the background service worker
- Copies `manifest.json` and all icon files

### Build with Options

**Watch mode** (rebuilds on file changes):
```bash
npm run build:watch
```

**Minified build**:
```bash
npm run build:minify
```

**Build with source maps**:
```bash
npm run build:sourcemap
```

### Clean Build Directory

Remove the `dist/` directory:

```bash
npm run clean
```

### Create Distribution Package

Create a zip file ready for Chrome Web Store or manual distribution:

```bash
npm run package
```

This creates `lapinlisa-extension.zip` in the project root containing all files from `dist/`.

## Build Output

The build process creates a `dist/` directory with the following structure:

```
dist/
├── manifest.json
├── content/
│   └── content-script.js (bundled)
├── background/
│   └── service-worker.js
└── icons/
    ├── icon-16.png
    ├── icon-48.png
    ├── icon-128.png
    ├── icon-enabled-16.png
    ├── icon-enabled-48.png
    ├── icon-enabled-128.png
    ├── icon-disabled-16.png
    ├── icon-disabled-48.png
    └── icon-disabled-128.png
```

## Loading the Extension

### Development (Unbundled)

For development, you can load the extension directly from the project root:

1. Open Chrome and navigate to `chrome://extensions`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the project root directory

### Production (Bundled)

For testing the bundled version:

1. Build the extension: `npm run build`
2. Open Chrome and navigate to `chrome://extensions`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `dist/` directory (not the project root)

## Troubleshooting

### Build Errors

**"Cannot find module 'esbuild'"**:
- Run `npm install` to install dependencies

**"Permission denied"**:
- Ensure you have write permissions in the project directory
- On Unix systems, check file permissions

**"Command not found: zip"** (for package script):
- On macOS: `zip` should be available by default
- On Linux: Install with `sudo apt-get install zip` or `sudo yum install zip`
- On Windows: Use a tool like 7-Zip or Git Bash which includes zip

### Extension Loading Errors

**"Failed to load extension"**:
- Check that `dist/manifest.json` exists and is valid JSON
- Verify all paths in manifest.json point to existing files
- Check browser console for specific error messages

**"Module not found" errors**:
- Ensure you're loading from `dist/` directory, not project root
- Verify the bundled `content-script.js` includes all dependencies
- Check that `manifest.json` has `"type": "module"` if needed

**"Syntax error" in bundled file**:
- Try rebuilding: `npm run clean && npm run build`
- Check source files for syntax errors
- Verify esbuild version is compatible

### Debugging Bundled Code

1. Build with source maps: `npm run build:sourcemap`
2. Load extension from `dist/`
3. Open browser DevTools (F12)
4. Source maps should allow debugging original source files

## Build Configuration

The build process uses esbuild configured in `build.js`. Key settings:

- **Format**: ES modules (`format: 'esm'`)
- **Platform**: Browser
- **Bundling**: All dependencies are bundled into a single file
- **Minification**: Optional (use `--minify` flag)
- **Source maps**: Optional (use `--sourcemap` flag)

## Notes

- The bundled content script is a single file with all dependencies included
- The background service worker is copied as-is (no bundling needed)
- Build artifacts in `dist/` are excluded from git (see `.gitignore`)
- The `prebuild` hook automatically cleans `dist/` before each build

