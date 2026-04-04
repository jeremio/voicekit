// Service worker — opens side panel on icon click, syncs TTS state on tab switch.

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  const data = await chrome.storage.local.get(['ttsEnabled', 'lang'])
  chrome.tabs.sendMessage(tabId, {
    type: 'TTS_TOGGLE',
    enabled: data.ttsEnabled !== undefined ? data.ttsEnabled : true,
    lang: data.lang ?? 'en-US',
  }).catch(() => {})
})
