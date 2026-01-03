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

function replaceInTextNode(textNode, replacements) {
  if (replacements.length === 0) {
    return;
  }
  
  // Work backwards from end to preserve indices
  const text = textNode.textContent;
  let newText = text;
  
  for (let i = replacements.length - 1; i >= 0; i--) {
    const replacement = replacements[i];
    const before = newText.substring(0, replacement.startIndex);
    const after = newText.substring(replacement.endIndex);
    newText = before + replacement.replacement + after;
  }
  
  textNode.textContent = newText;
}

console.log('Lapinlisä content script loaded');

// Check if extension is enabled for this tab
// TODO: Query background script for state
// TODO: If enabled, process page
