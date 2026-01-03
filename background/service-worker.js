// ABOUTME: Background service worker for Lapinlisä extension
// ABOUTME: Manages extension state (enabled/disabled) per tab

function updateIcon(tabId, enabled) {
  const iconPath = enabled
    ? {
        16: 'icons/icon-enabled-16.png',
        48: 'icons/icon-enabled-48.png',
        128: 'icons/icon-enabled-128.png'
      }
    : {
        16: 'icons/icon-disabled-16.png',
        48: 'icons/icon-disabled-48.png',
        128: 'icons/icon-disabled-128.png'
      };
  
  chrome.action.setIcon({tabId, path: iconPath});
}

// Initialize icon state for all tabs on startup
chrome.runtime.onStartup.addListener(async () => {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (tab.id) {
      const key = `tab_${tab.id}`;
      const result = await chrome.storage.session.get([key]);
      const enabled = result[key] ?? true;
      updateIcon(tab.id, enabled);
    }
  }
});

// Update icon when tab is updated
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.id) {
    const key = `tab_${tab.id}`;
    const result = await chrome.storage.session.get([key]);
    const enabled = result[key] ?? true;
    updateIcon(tab.id, enabled);
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  // Get current state for this tab
  const key = `tab_${tab.id}`;
  const result = await chrome.storage.session.get([key]);
  const currentState = result[key] ?? true;
  
  // Toggle state
  const newState = !currentState;
  
  // Save state
  await chrome.storage.session.set({ [key]: newState });
  
  // Update icon
  updateIcon(tab.id, newState);
  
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

