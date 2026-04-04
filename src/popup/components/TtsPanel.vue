<template>
  <div class="tts-panel">
    <p class="description">
      Select any text on a web page — it will be read aloud automatically.
    </p>

    <div class="toggle-row">
      <label class="toggle-label">
        <span>Auto-read on selection</span>
        <button
          class="toggle-btn"
          :class="{ enabled: ttsEnabled }"
          @click="toggleTts"
        >
          {{ ttsEnabled ? 'ON' : 'OFF' }}
        </button>
      </label>
    </div>

    <div class="settings">
      <div class="setting-row">
        <label>Rate</label>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          v-model.number="settings.rate"
          @change="saveSettings"
        />
        <span class="setting-value">{{ settings.rate }}</span>
      </div>

      <div class="setting-row">
        <label>Pitch</label>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          v-model.number="settings.pitch"
          @change="saveSettings"
        />
        <span class="setting-value">{{ settings.pitch }}</span>
      </div>

      <div class="setting-row">
        <label>Volume</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          v-model.number="settings.volume"
          @change="saveSettings"
        />
        <span class="setting-value">{{ settings.volume }}</span>
      </div>
    </div>

    <div class="manual-section">
      <p class="section-label">Or type text to read:</p>
      <textarea
        v-model="manualText"
        placeholder="Type something..."
        rows="3"
      ></textarea>
      <div class="manual-controls">
        <button class="speak-btn" @click="speakManual" :disabled="!manualText.trim()">
          Speak
        </button>
        <button class="stop-btn" @click="stopSpeaking">
          Stop
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const ttsEnabled = ref(true)
const manualText = ref('')
const settings = ref({
  rate: 0.9,
  pitch: 1.1,
  volume: 1.0,
})

onMounted(async () => {
  const data = await chrome.storage.local.get(['ttsEnabled', 'ttsSettings'])
  if (data.ttsEnabled !== undefined) ttsEnabled.value = data.ttsEnabled
  if (data.ttsSettings) settings.value = data.ttsSettings
})

async function toggleTts() {
  ttsEnabled.value = !ttsEnabled.value
  await chrome.storage.local.set({ ttsEnabled: ttsEnabled.value })
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, {
      type: 'TTS_TOGGLE',
      enabled: ttsEnabled.value,
    })
  })
}

async function saveSettings() {
  await chrome.storage.local.set({ ttsSettings: settings.value })
}

function speakManual() {
  if (!manualText.value.trim()) return
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, {
      type: 'TTS_SPEAK',
      text: manualText.value.trim(),
      settings: settings.value,
    })
  })
}

function stopSpeaking() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, {
      type: 'TTS_STOP',
    })
  })
}
</script>

<style scoped>
.tts-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.description {
  color: #888;
  font-size: 12px;
  line-height: 1.5;
}

.toggle-row {
  background: #0f3460;
  border-radius: 6px;
  padding: 12px;
}

.toggle-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.toggle-btn {
  padding: 4px 14px;
  border: none;
  border-radius: 4px;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
  background: #444;
  color: #888;
  transition: background 0.2s, color 0.2s;
}

.toggle-btn.enabled {
  background: #e94560;
  color: white;
}

.settings {
  background: #0f3460;
  border-radius: 6px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.setting-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.setting-row label {
  width: 50px;
  font-size: 12px;
  color: #aaa;
}

.setting-row input[type="range"] {
  flex: 1;
  accent-color: #e94560;
}

.setting-value {
  width: 28px;
  text-align: right;
  font-size: 12px;
  color: #ccc;
}

.section-label {
  font-size: 12px;
  color: #888;
  margin-bottom: 6px;
}

.manual-section textarea {
  width: 100%;
  background: #0f3460;
  border: 1px solid #1a4a7a;
  border-radius: 6px;
  color: #e0e0e0;
  padding: 10px;
  font-family: inherit;
  font-size: 13px;
  resize: vertical;
}

.manual-controls {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.speak-btn, .stop-btn {
  flex: 1;
  padding: 8px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
}

.speak-btn {
  background: #e94560;
  color: white;
}

.speak-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.stop-btn {
  background: #333;
  color: #ccc;
}

.stop-btn:hover {
  background: #444;
}
</style>
