// ABOUTME: Main content script for Lapinlisä extension
// ABOUTME: Coordinates number detection, context analysis, exaggeration, and formatting

const { detectNumbers } = require('./number-detector.js');
const { analyzeContext } = require('./context-analyzer.js');
const { exaggerate } = require('./exaggeration-engine.js');
const { formatNumber } = require('./formatter.js');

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

console.log('Lapinlisä content script loaded');

// Check if extension is enabled for this tab
// TODO: Query background script for state
// TODO: If enabled, process page
