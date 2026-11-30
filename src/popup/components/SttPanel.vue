<template>
  <div class="stt-panel">

    <!-- Transcript -->
    <div class="transcript-box" :class="{ recording: isListening }">
      <p v-if="!transcript && !interim" class="placeholder">
        Press Record and start speaking...
      </p>
      <p v-else class="transcript-text">
        {{ transcript }}<span class="interim">{{ interim }}</span>
      </p>
    </div>

    <!-- Record button -->
    <button class="rec-btn" :class="{ active: isListening }" @click="toggle">
      <span class="rec-dot" :class="{ pulse: isListening }"></span>
      {{ isListening ? 'Stop recording' : 'Record' }}
    </button>

    <!-- Secondary actions -->
    <div v-if="transcript" class="actions">
      <button class="action-btn" @click="copy">Copy</button>
      <button class="action-btn" :class="{ 'action-btn--warn': !fieldActive }" @click="inject">
        Inject into page
      </button>
      <button class="action-btn action-btn--danger" @click="clear">Clear</button>
    </div>

    <!-- Field status -->
    <Transition name="fade">
      <p v-if="transcript && !fieldActive" class="field-hint">
        Click a text field on the page before injecting.
      </p>
    </Transition>

    <!-- Toast -->
    <Transition name="fade">
      <p v-if="toast" class="toast" :class="toast.type">{{ toast.text }}</p>
    </Transition>

    <!-- History -->
    <History :entries="history" @delete="removeEntry" @copy="copyText" @clear="clearAll" />

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import History from './History.vue'
import { loadHistory, saveEntry, deleteEntry, clearHistory } from '../storage.js'
import { MSG } from '../../shared/messages.js'

const props = defineProps({ lang: { type: String, required: true } })

const isListening = ref(false)
const transcript = ref('')
const interim = ref('')
const toast = ref(null)
const history = ref([])
const fieldActive = ref(false)

onMounted(async () => {
  history.value = await loadHistory()
  chrome.runtime.onMessage.addListener(onMessage)
})

onUnmounted(() => {
  chrome.runtime.onMessage.removeListener(onMessage)
  if (isListening.value) sendToTab({ type: MSG.STT_STOP })
})

watch(() => props.lang, (newLang) => {
  if (isListening.value) {
    sendToTab({ type: MSG.STT_STOP })
    setTimeout(() => sendToTab({ type: MSG.STT_START, lang: newLang }), 200)
  }
})

function onMessage(message) {
  switch (message.type) {
    case MSG.STT_RESULT:
      if (message.finalDelta) transcript.value += message.finalDelta
      interim.value = message.interim ?? ''
      break
    case MSG.STT_ERROR:
      showToast(friendlyError(message.error), 'error')
      isListening.value = false
      break
    case MSG.STT_STOPPED:
      isListening.value = false
      break
    case MSG.FIELD_STATUS:
      fieldActive.value = message.active
      break
  }
}

function sendToTab(message) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0]
    if (!tab) {
      showToast('No active tab. Open a website first.', 'error')
      isListening.value = false
      return
    }

    // Pas de contrôle d'URL (il exigerait la permission "tabs") : sur chrome:// ou une page
    // ouverte avant l'installation, le script de contenu est absent et l'envoi échoue.
    chrome.tabs.sendMessage(tab.id, message).catch(() => {
      showToast('Could not reach the page. Open a website, or refresh it if it was already open.', 'error')
      isListening.value = false
    })
  })
}

async function toggle() {
  if (isListening.value) await stop()
  else start()
}

function start() {
  transcript.value = ''
  interim.value = ''
  toast.value = null
  sendToTab({ type: MSG.STT_START, lang: props.lang })
  isListening.value = true
}

async function stop() {
  sendToTab({ type: MSG.STT_STOP })
  isListening.value = false
  interim.value = ''
  if (transcript.value.trim()) {
    const entry = await saveEntry(transcript.value.trim())
    history.value.unshift(entry)
  }
}

async function copy() { await copyText(transcript.value) }

async function copyText(text) {
  if (!text) return
  await navigator.clipboard.writeText(text)
  showToast('Copied to clipboard')
}

function inject() {
  if (!transcript.value) return
  sendToTab({ type: MSG.INJECT_TEXT, text: transcript.value })
  showToast('Injected into page')
}

function clear() {
  transcript.value = ''
  interim.value = ''
}

async function removeEntry(id) {
  await deleteEntry(id)
  history.value = history.value.filter((e) => e.id !== id)
}

async function clearAll() {
  await clearHistory()
  history.value = []
}

function friendlyError(error) {
  const map = {
    'not-allowed': 'Microphone access denied. Allow it for this site and retry.',
    'no-speech': 'No speech detected.',
    'not-supported': 'Speech recognition is not supported in this browser.',
    'network': 'Network error. Check your connection.',
  }
  return map[error] ?? `Error: ${error}`
}

let toastTimer = null
function showToast(text, type = 'success') {
  clearTimeout(toastTimer)
  toast.value = { text, type }
  toastTimer = setTimeout(() => (toast.value = null), 3000)
}
</script>

<style scoped>
.stt-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  overflow: hidden;
}

/* Transcript */
.transcript-box {
  min-height: 100px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 14px;
  transition: border-color 0.2s;
  overflow-y: auto;
}

.transcript-box.recording {
  border-color: var(--accent);
}

.placeholder {
  color: var(--text-muted);
  font-style: italic;
}

.transcript-text {
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.6;
}

.interim {
  color: var(--text-muted);
}

/* Record button */
.rec-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px;
  border: none;
  border-radius: var(--radius);
  background: var(--accent);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  transition: background 0.15s;
}

.rec-btn.active {
  background: var(--accent-dim);
}

.rec-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fff;
  flex-shrink: 0;
}

.rec-dot.pulse {
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}

/* Secondary actions */
.actions {
  display: flex;
  gap: 6px;
}

.action-btn {
  flex: 1;
  padding: 7px 4px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-muted);
  transition: color 0.15s, border-color 0.15s, background 0.15s;
}

.action-btn:hover {
  color: var(--text);
  border-color: #4a4f66;
  background: var(--surface-2);
}

.action-btn--danger:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: transparent;
}

.action-btn--warn {
  border-color: #5a4a2a;
  color: #a08050;
}

.field-hint {
  font-size: 11px;
  color: #a08050;
  padding: 0 2px;
}

/* Toast */
.toast {
  font-size: 12px;
  padding: 8px 12px;
  border-radius: var(--radius);
  border: 1px solid transparent;
}

.toast.success {
  color: #6ee7b7;
  background: #052e16;
  border-color: #065f46;
}

.toast.error {
  color: #fca5a5;
  background: #1c0a0a;
  border-color: #7f1d1d;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
