// Content script — runs in every page.
// Handles:
//   - TTS: reads selected text aloud when enabled
//   - Inject: inserts dictated text into the active field

let ttsEnabled = true
let selectionTimer = null

// --- Init: load saved TTS preference ---
chrome.storage.local.get(['ttsEnabled', 'ttsSettings']).then((data) => {
  if (data.ttsEnabled !== undefined) ttsEnabled = data.ttsEnabled
})

// --- TTS: listen for text selection ---
document.addEventListener('mouseup', handleSelectionChange)
document.addEventListener('keyup', handleSelectionChange)

function handleSelectionChange() {
  clearTimeout(selectionTimer)
  selectionTimer = setTimeout(() => {
    const selected = window.getSelection()?.toString().trim()
    if (ttsEnabled && selected) {
      speakText(selected)
    }
  }, 300)
}

document.addEventListener('selectionchange', () => {
  const selected = window.getSelection()?.toString().trim()
  if (!selected) {
    window.speechSynthesis.cancel()
  }
})

function speakText(text, settings = {}) {
  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = settings.rate ?? 0.9
  utterance.pitch = settings.pitch ?? 1.1
  utterance.volume = settings.volume ?? 1.0
  utterance.lang = 'en-US'

  const voices = window.speechSynthesis.getVoices()
  const preferred = voices.find((v) => v.lang === 'en-GB') ||
    voices.find((v) => v.lang.startsWith('en'))
  if (preferred) utterance.voice = preferred

  window.speechSynthesis.speak(utterance)
}

// --- Messages from popup ---
chrome.runtime.onMessage.addListener((message) => {
  switch (message.type) {
    case 'TTS_TOGGLE':
      ttsEnabled = message.enabled
      if (!ttsEnabled) window.speechSynthesis.cancel()
      break

    case 'TTS_SPEAK':
      speakText(message.text, message.settings ?? {})
      break

    case 'TTS_STOP':
      window.speechSynthesis.cancel()
      break

    case 'INJECT_TEXT':
      injectText(message.text)
      break
  }
})

// --- Inject text into the active element ---
function injectText(text) {
  const el = document.activeElement

  if (!el) return

  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
    const start = el.selectionStart ?? el.value.length
    const end = el.selectionEnd ?? el.value.length
    el.value = el.value.slice(0, start) + text + el.value.slice(end)
    el.selectionStart = el.selectionEnd = start + text.length
    el.dispatchEvent(new Event('input', { bubbles: true }))
    return
  }

  if (el.isContentEditable) {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0)
      range.deleteContents()
      range.insertNode(document.createTextNode(text))
      range.collapse(false)
      selection.removeAllRanges()
      selection.addRange(range)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
  }
}
