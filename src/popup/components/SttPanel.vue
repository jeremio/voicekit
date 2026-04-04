<template>
  <div class="stt-panel">
    <div class="transcription-box" :class="{ listening: isListening }">
      <p v-if="!transcript && !interimTranscript" class="placeholder">
        Click the button and start speaking...
      </p>
      <p v-else class="transcript-text">
        {{ transcript }}
        <span class="interim">{{ interimTranscript }}</span>
      </p>
    </div>

    <div class="controls">
      <button
        class="record-btn"
        :class="{ active: isListening }"
        @click="toggleRecording"
        :disabled="!speechSupported"
      >
        {{ isListening ? 'Stop' : 'Record' }}
      </button>

      <button
        class="action-btn"
        @click="copyToClipboard"
        :disabled="!transcript"
        title="Copy to clipboard"
      >
        Copy
      </button>

      <button
        class="action-btn"
        @click="injectIntoPage"
        :disabled="!transcript"
        title="Inject into active field"
      >
        Inject
      </button>

      <button
        class="action-btn danger"
        @click="clearTranscript"
        :disabled="!transcript && !interimTranscript"
        title="Clear"
      >
        Clear
      </button>
    </div>

    <p v-if="!speechSupported" class="error">
      Speech Recognition is not supported in this browser.
    </p>

    <p v-if="statusMessage" class="status">{{ statusMessage }}</p>

    <History :entries="history" @delete="deleteEntry" />
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import History from './History.vue'
import { loadHistory, saveEntry, deleteEntry as removeEntry } from '../storage.js'

const speechSupported = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window

const isListening = ref(false)
const transcript = ref('')
const interimTranscript = ref('')
const statusMessage = ref('')
const history = ref([])

let recognition = null

async function init() {
  history.value = await loadHistory()
}

init()

function buildRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  const rec = new SR()
  rec.lang = 'en-US'
  rec.continuous = true
  rec.interimResults = true

  rec.onresult = (event) => {
    let interim = ''
    let final = transcript.value

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i]
      if (result.isFinal) {
        final += result[0].transcript
      } else {
        interim += result[0].transcript
      }
    }

    transcript.value = final
    interimTranscript.value = interim
  }

  rec.onerror = (event) => {
    statusMessage.value = `Error: ${event.error}`
    isListening.value = false
  }

  rec.onend = () => {
    if (isListening.value) {
      rec.start()
    }
  }

  return rec
}

async function toggleRecording() {
  if (isListening.value) {
    stopRecording()
  } else {
    startRecording()
  }
}

function startRecording() {
  if (!speechSupported) return
  statusMessage.value = ''
  recognition = buildRecognition()
  recognition.start()
  isListening.value = true
}

async function stopRecording() {
  if (!recognition) return
  isListening.value = false
  recognition.stop()
  recognition = null
  interimTranscript.value = ''

  if (transcript.value.trim()) {
    const entry = await saveEntry(transcript.value.trim())
    history.value.unshift(entry)
  }
}

async function copyToClipboard() {
  if (!transcript.value) return
  await navigator.clipboard.writeText(transcript.value)
  flashStatus('Copied to clipboard')
}

function injectIntoPage() {
  if (!transcript.value) return
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, {
      type: 'INJECT_TEXT',
      text: transcript.value,
    })
    flashStatus('Injected into page')
  })
}

function clearTranscript() {
  transcript.value = ''
  interimTranscript.value = ''
}

async function deleteEntry(id) {
  await removeEntry(id)
  history.value = history.value.filter((e) => e.id !== id)
}

function flashStatus(msg) {
  statusMessage.value = msg
  setTimeout(() => (statusMessage.value = ''), 2000)
}

onUnmounted(() => {
  if (recognition) recognition.stop()
})
</script>

<style scoped>
.stt-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.transcription-box {
  min-height: 100px;
  background: #0f3460;
  border: 1px solid #1a4a7a;
  border-radius: 6px;
  padding: 12px;
  transition: border-color 0.2s;
}

.transcription-box.listening {
  border-color: #e94560;
}

.placeholder {
  color: #666;
  font-style: italic;
}

.transcript-text {
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.interim {
  color: #888;
}

.controls {
  display: flex;
  gap: 8px;
}

.record-btn {
  flex: 2;
  padding: 8px;
  border: none;
  border-radius: 5px;
  background: #e94560;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.record-btn.active {
  background: #c0392b;
}

.record-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.action-btn {
  flex: 1;
  padding: 8px;
  border: 1px solid #0f3460;
  border-radius: 5px;
  background: transparent;
  color: #ccc;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.2s, color 0.2s;
}

.action-btn:hover:not(:disabled) {
  background: #0f3460;
  color: white;
}

.action-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.action-btn.danger:hover:not(:disabled) {
  background: #3d1a1a;
  border-color: #e94560;
  color: #e94560;
}

.error {
  color: #e94560;
  font-size: 12px;
}

.status {
  color: #4caf50;
  font-size: 12px;
}
</style>
