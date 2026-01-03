// ABOUTME: Main content script for Lapinlisä extension
// ABOUTME: Coordinates number detection, context analysis, exaggeration, and formatting

const { detectNumbers } = require('./number-detector.js');
const { analyzeContext } = require('./context-analyzer.js');
const { exaggerate } = require('./exaggeration-engine.js');
const { formatNumber } = require('./formatter.js');

const processedNodes = new WeakSet();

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

function processPage() {
  const textNodes = getAllTextNodes(document.body);
  for (const textNode of textNodes) {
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
}

async function isExtensionEnabled() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({action: 'getState'}, (response) => {
      resolve(response?.enabled ?? true);
    });
  });
}

console.log('Lapinlisä content script loaded');

// Initialize extension
(async () => {
  const enabled = await isExtensionEnabled();
  if (enabled) {
    processPage();
    setupMutationObserver();
  }
})();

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
