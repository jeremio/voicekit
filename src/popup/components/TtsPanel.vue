<template>
  <div class="tts-panel">

    <section class="section">
      <div class="row-label">
        <div>
          <p class="label">Auto-read on selection</p>
          <p class="desc">Select any text on the page to hear it aloud.</p>
        </div>
        <button class="toggle" :class="{ on: ttsEnabled }" @click="toggleTts">
          {{ ttsEnabled ? 'On' : 'Off' }}
        </button>
      </div>

      <Transition name="fade">
        <div v-if="isSpeaking" class="speaking-bar">
          <span class="speaking-dot"></span>
          <span class="speaking-label">Reading aloud...</span>
          <button class="speaking-stop" @click="stopSpeak">Stop</button>
        </div>
      </Transition>
    </section>

    <section class="section section--grow">
      <p class="section-title">Manual input</p>
      <textarea v-model="text" placeholder="Type text to read aloud..." class="textarea"></textarea>
      <div class="row-btns">
        <button class="btn btn--primary" :disabled="!text.trim() || isSpeaking" @click="speak">Speak</button>
        <button class="btn" :disabled="!isSpeaking" @click="stopSpeak">Stop</button>
      </div>
    </section>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getSetting, setSetting } from '../storage.js'
import { MSG } from '../../shared/messages.js'

const props = defineProps({ lang: { type: String, required: true } })

const ttsEnabled = ref(true)
const isSpeaking = ref(false)
const text = ref('')

onMounted(async () => {
  ttsEnabled.value = await getSetting('ttsEnabled', true)
  chrome.runtime.onMessage.addListener(onMessage)
})

onUnmounted(() => {
  chrome.runtime.onMessage.removeListener(onMessage)
})

function onMessage(message) {
  if (message.type === MSG.TTS_SPEAKING) {
    isSpeaking.value = message.speaking
  }
}

function sendToTab(message) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, message).catch(() => {})
  })
}

async function toggleTts() {
  ttsEnabled.value = !ttsEnabled.value
  await setSetting('ttsEnabled', ttsEnabled.value)
  sendToTab({ type: MSG.TTS_TOGGLE, enabled: ttsEnabled.value })
}

async function speak() {
  if (!text.value.trim()) return
  const settings = await getSetting('ttsSettings', { rate: 0.9, pitch: 1.1 })
  sendToTab({ type: MSG.TTS_SPEAK, text: text.value.trim(), settings, lang: props.lang })
}

function stopSpeak() {
  sendToTab({ type: MSG.TTS_STOP })
  isSpeaking.value = false
}
</script>

<style scoped>
.tts-panel {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  overflow: hidden;
}

.section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section--grow {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
}

.row-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.label {
  font-size: 13px;
  color: var(--text);
  margin-bottom: 2px;
}

.desc {
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.4;
}

.toggle {
  flex-shrink: 0;
  padding: 4px 14px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 600;
  transition: all 0.15s;
}

.toggle.on {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

/* Speaking indicator */
.speaking-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.speaking-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
  flex-shrink: 0;
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}

.speaking-label {
  font-size: 12px;
  color: var(--text-muted);
  flex: 1;
}

.speaking-stop {
  padding: 3px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-muted);
  font-size: 11px;
  transition: all 0.15s;
}

.speaking-stop:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.textarea {
  flex: 1;
  width: 100%;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text);
  padding: 10px 12px;
  font-family: inherit;
  font-size: 13px;
  resize: none;
  line-height: 1.5;
  min-height: 80px;
}

.textarea:focus {
  outline: none;
  border-color: #4a4f66;
}

.row-btns {
  display: flex;
  gap: 6px;
}

.btn {
  flex: 1;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
  transition: all 0.15s;
}

.btn:hover:not(:disabled) {
  color: var(--text);
  border-color: #4a4f66;
  background: var(--surface-2);
}

.btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.btn--primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.btn--primary:hover:not(:disabled) {
  background: var(--accent-dim);
  border-color: var(--accent-dim);
  color: #fff;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
