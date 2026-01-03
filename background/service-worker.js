// ABOUTME: Background service worker for Lapinlisä extension
// ABOUTME: Manages extension state (enabled/disabled) per tab

chrome.action.onClicked.addListener(async (tab) => {
  // Get current state for this tab
  const key = `tab_${tab.id}`;
  const result = await chrome.storage.session.get([key]);
  const currentState = result[key] ?? true;
  
  // Toggle state
  const newState = !currentState;
  
  // Save state
  await chrome.storage.session.set({ [key]: newState });
  
  // Notify content script of state change
  try {
    await chrome.tabs.sendMessage(tab.id, {
      action: 'toggle',
      enabled: newState
    });
  } catch (error) {
    // Content script might not be loaded yet, that's okay
    console.log('Could not send message to content script:', error);
  }
  
  // Update icon (placeholder for now)
  console.log('Extension toggled for tab:', tab.id, 'New state:', newState);
});

// Handle state queries from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getState') {
    const tabId = sender.tab?.id;
    if (tabId) {
      const key = `tab_${tabId}`;
      chrome.storage.session.get([key], (result) => {
        sendResponse({enabled: result[key] ?? true});
      });
      return true; // Keep channel open for async response
    }
  }
  return false;
});

