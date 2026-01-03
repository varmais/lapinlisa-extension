// ABOUTME: Build script for bundling Lapinlisä extension
// ABOUTME: Bundles content script and copies static assets to dist/

import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Parse command line arguments
const args = process.argv.slice(2);
const watch = args.includes('--watch');
const minify = args.includes('--minify');
const sourcemap = args.includes('--sourcemap');

// Create dist directory structure
mkdirSync('dist/content', { recursive: true });
mkdirSync('dist/background', { recursive: true });
mkdirSync('dist/icons', { recursive: true });

// Build options
const buildOptions = {
  entryPoints: ['content/content-script.js'],
  bundle: true,
  outfile: 'dist/content/content-script.js',
  format: 'esm',
  platform: 'browser',
  sourcemap: sourcemap,
  minify: minify,
};

// Build content script
if (watch) {
  const ctx = await build({
    ...buildOptions,
    watch: {
      onRebuild(error, result) {
        if (error) console.error('Watch build failed:', error);
        else console.log('Watch build succeeded');
      }
    }
  });
  console.log('Content script bundled successfully (watching for changes...)');
  // Keep process alive in watch mode
  process.on('SIGINT', () => {
    ctx.dispose();
    process.exit(0);
  });
} else {
  await build(buildOptions);
  console.log('Content script bundled successfully');
}

// Copy background service worker (standalone, no imports)
copyFileSync('background/service-worker.js', 'dist/background/service-worker.js');
console.log('Background service worker copied successfully');

// Copy static assets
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

// Copy manifest.json
copyFileSync('manifest.json', 'dist/manifest.json');
console.log('Manifest.json copied successfully');

// Copy icons directory
copyDir('icons', 'dist/icons');
console.log('Icons copied successfully');

