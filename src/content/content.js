// Content script — runs in every web page.
// Handles STT, TTS, text injection, and page state reporting.

import { injectText, isEditable } from './inject.js'

// --- State ---
let ttsEnabled = false // lecture auto de la sélection : désactivée par défaut
let ttsLang = 'en-US'
let selectionTimer = null
let sttRecognition = null
let sttListening = false
let voices = []

// --- Init ---
chrome.storage.local.get(['ttsEnabled', 'lang']).then((data) => {
  if (data.ttsEnabled !== undefined) ttsEnabled = data.ttsEnabled
  if (data.lang) ttsLang = data.lang
})

// Réglages partagés : chaque onglet suit chrome.storage, sans message du panneau
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return
  if (changes.ttsEnabled) {
    ttsEnabled = changes.ttsEnabled.newValue ?? false
    if (!ttsEnabled) window.speechSynthesis.cancel()
  }
  if (changes.lang?.newValue) ttsLang = changes.lang.newValue
})

voices = window.speechSynthesis.getVoices()
window.speechSynthesis.onvoiceschanged = () => {
  voices = window.speechSynthesis.getVoices()
}

// ========== Field status ==========
// Track focused editable elements and notify the panel.

document.addEventListener('focusin', (e) => {
  if (isEditable(e.target)) {
    notify({ type: 'FIELD_STATUS', active: true })
  }
})

document.addEventListener('focusout', () => {
  notify({ type: 'FIELD_STATUS', active: false })
})

// ========== TTS ==========

document.addEventListener('mouseup', onSelectionChange)
document.addEventListener('keyup', onSelectionChange)

function onSelectionChange() {
  clearTimeout(selectionTimer)
  selectionTimer = setTimeout(() => {
    const text = window.getSelection()?.toString().trim()
    if (ttsEnabled && text) speakText(text)
  }, 300)
}

document.addEventListener('selectionchange', () => {
  if (!window.getSelection()?.toString().trim()) {
    window.speechSynthesis.cancel()
  }
})

function speakText(text, settings = {}, lang = null) {
  window.speechSynthesis.cancel()

  const uLang = lang ?? ttsLang
  const u = new SpeechSynthesisUtterance(text)
  u.lang = uLang
  u.rate = settings.rate ?? 0.9
  u.pitch = settings.pitch ?? 1.1

  const prefix = uLang.split('-')[0]
  const voice = voices.find((v) => v.lang === uLang) ||
    voices.find((v) => v.lang.startsWith(prefix))
  if (voice) u.voice = voice

  u.onstart = () => notify({ type: 'TTS_SPEAKING', speaking: true })
  u.onend = () => notify({ type: 'TTS_SPEAKING', speaking: false })
  u.onerror = () => notify({ type: 'TTS_SPEAKING', speaking: false })

  window.speechSynthesis.speak(u)
}

// ========== STT ==========

function startSTT(lang) {
  if (sttListening) return

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SR) {
    notify({ type: 'STT_ERROR', error: 'not-supported' })
    return
  }

  sttRecognition = new SR()
  sttRecognition.lang = lang
  sttRecognition.continuous = true
  sttRecognition.interimResults = true

  sttRecognition.onresult = (event) => {
    let interim = ''
    let finalDelta = ''
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) {
        finalDelta += event.results[i][0].transcript
      } else {
        interim += event.results[i][0].transcript
      }
    }
    notify({ type: 'STT_RESULT', finalDelta, interim })
  }

  sttRecognition.onerror = (event) => {
    if (event.error === 'no-speech') return
    notify({ type: 'STT_ERROR', error: event.error })
    sttListening = false
  }

  sttRecognition.onend = () => {
    if (sttListening) sttRecognition.start()
  }

  sttRecognition.start()
  sttListening = true
}

function stopSTT() {
  sttListening = false
  if (sttRecognition) {
    sttRecognition.stop()
    sttRecognition = null
  }
  notify({ type: 'STT_STOPPED' })
}

function notify(message) {
  chrome.runtime.sendMessage(message).catch(() => {})
}

// ========== Messages ==========

chrome.runtime.onMessage.addListener((message) => {
  switch (message.type) {
    case 'STT_START':
      startSTT(message.lang ?? ttsLang)
      break
    case 'STT_STOP':
      stopSTT()
      break
    case 'TTS_SPEAK':
      speakText(message.text, message.settings ?? {}, message.lang ?? null)
      break
    case 'TTS_STOP':
      window.speechSynthesis.cancel()
      notify({ type: 'TTS_SPEAKING', speaking: false })
      break
    case 'INJECT_TEXT':
      injectText(message.text)
      break
  }
})
