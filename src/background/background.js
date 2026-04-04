// Service worker — coordinates messages between popup and content scripts.
// Does not run Web APIs directly (service workers have no DOM access).

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Forward TTS settings update to all tabs if needed
  if (message.type === 'TTS_SETTINGS_CHANGED') {
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        chrome.tabs.sendMessage(tab.id, message).catch(() => {})
      })
    })
  }

  return false
})

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  // Sync TTS enabled state to newly activated tab
  const data = await chrome.storage.local.get('ttsEnabled')
  const enabled = data.ttsEnabled !== undefined ? data.ttsEnabled : true
  chrome.tabs.sendMessage(tabId, { type: 'TTS_TOGGLE', enabled }).catch(() => {})
})
