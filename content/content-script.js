// ABOUTME: Main content script for Lapinlisä extension
// ABOUTME: Coordinates number detection, context analysis, exaggeration, and formatting

import { detectNumbers } from './number-detector.js';
import { analyzeContext } from './context-analyzer.js';
import { exaggerate } from './exaggeration-engine.js';
import { formatNumber } from './formatter.js';

const processedNodes = new WeakSet();

// Cache for context analysis results (key: text pattern, value: context)
const contextCache = new Map();
const MAX_CACHE_SIZE = 1000;

let observer;
let debounceTimer;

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
  // Disconnect existing observer if any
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
    // Create cache key from number value, position, and surrounding context
    // Include more context (30 chars) and position to prevent collisions
    const beforeContext = detected.context.before.slice(-30);
    const afterContext = detected.context.after.slice(0, 30);
    const cacheKey = `${detected.value}_${detected.position.startIndex}_${beforeContext}_${afterContext}`;
    
    // Check cache first
    let context = contextCache.get(cacheKey);
    if (!context) {
      context = analyzeContext(detected);
      // Limit cache size to prevent memory issues
      if (contextCache.size >= MAX_CACHE_SIZE) {
        // Remove oldest entry (simple FIFO)
        const firstKey = contextCache.keys().next().value;
        contextCache.delete(firstKey);
      }
      contextCache.set(cacheKey, context);
    }
    
    // Use decimal places from detected number (or extract from original text as fallback)
    const decimalPlaces = detected.decimalPlaces !== undefined ? detected.decimalPlaces : 
      (detected.originalText.match(/[.,](\d+)/) ? detected.originalText.match(/[.,](\d+)/)[1].length : null);
    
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
  
  // Work backwards from end to preserve indices
  // Sort replacements by position first to ensure correct order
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

// Process text nodes in batches to avoid blocking
function processBatch(textNodes, startIndex, batchSize = 50) {
  const endIndex = Math.min(startIndex + batchSize, textNodes.length);
  
  for (let i = startIndex; i < endIndex; i++) {
    const textNode = textNodes[i];
    
    // Skip if already processed
    if (processedNodes.has(textNode)) {
      continue;
    }
    
    const replacements = processTextNode(textNode);
    if (replacements.length > 0) {
      replaceInTextNode(textNode, replacements);
      processedNodes.add(textNode);
    }
  }
  
  // Continue with next batch if there are more nodes
  if (endIndex < textNodes.length) {
    // Use requestIdleCallback if available, otherwise setTimeout
    if (window.requestIdleCallback) {
      requestIdleCallback(() => {
        processBatch(textNodes, endIndex, batchSize);
      }, { timeout: 1000 });
    } else {
      setTimeout(() => {
        processBatch(textNodes, endIndex, batchSize);
      }, 0);
    }
  }
}

function processPage() {
  if (!document.body) {
    console.warn('Lapinlisä: document.body not available yet');
    return;
  }
  
  const textNodes = getAllTextNodes(document.body);
  console.log('Lapinlisä: Found', textNodes.length, 'text nodes to process');
  
  // Process in batches to avoid blocking the main thread
  if (textNodes.length > 0) {
    processBatch(textNodes, 0, 50);
  } else {
    console.warn('Lapinlisä: No text nodes found on page');
  }
}

async function isExtensionEnabled() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({action: 'getState'}, (response) => {
      if (chrome.runtime.lastError) {
        // If there's an error (e.g., background not ready), default to enabled
        console.log('Lapinlisä: Could not query background state, defaulting to enabled:', chrome.runtime.lastError.message);
        resolve(true);
      } else {
        resolve(response?.enabled ?? true);
      }
    });
  });
}

console.log('Lapinlisä content script loaded');

// Initialize extension when DOM is ready
function initializeExtension() {
  // Ensure document.body exists
  if (!document.body) {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initializeExtension);
      return;
    }
  }
  
  (async () => {
    try {
      const enabled = await isExtensionEnabled();
      console.log('Lapinlisä: Extension enabled:', enabled);
      if (enabled) {
        processPage();
        setupMutationObserver();
      }
    } catch (error) {
      console.error('Lapinlisä: Error initializing extension:', error);
      // Try to process anyway if there's an error
      processPage();
      setupMutationObserver();
    }
  })();
}

// Start initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeExtension);
} else {
  // DOM is already ready
  initializeExtension();
}

// Listen for state change messages from background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggle') {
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
