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
  
  // Update icon (placeholder for now)
  console.log('Extension toggled for tab:', tab.id, 'New state:', newState);
});

