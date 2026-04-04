<template>
  <div class="app">
    <header class="header">
      <div class="header-inner">
        <span class="logo">VoiceKit</span>
        <LangSelector v-model="lang" :options="langOptions" />
      </div>
      <nav class="tabs">
        <button class="tab" :class="{ active: activeTab === 'stt' }" @click="activeTab = 'stt'">
          Dictate
        </button>
        <button class="tab" :class="{ active: activeTab === 'tts' }" @click="activeTab = 'tts'">
          Read
        </button>
        <button class="tab" :class="{ active: activeTab === 'settings' }" @click="activeTab = 'settings'">
          Settings
        </button>
      </nav>
    </header>

    <main class="main">
      <SttPanel v-if="activeTab === 'stt'" :lang="lang" />
      <TtsPanel v-else-if="activeTab === 'tts'" :lang="lang" />
      <SettingsPanel v-else />
    </main>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import LangSelector from './components/LangSelector.vue'
import SttPanel from './components/SttPanel.vue'
import TtsPanel from './components/TtsPanel.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import { getSetting, setSetting } from './storage.js'

const langOptions = [
  { label: 'EN', value: 'en-US' },
  { label: 'ES', value: 'es-ES' },
  { label: 'FR', value: 'fr-FR' },
  { label: 'DE', value: 'de-DE' },
]

const lang = ref('en-US')
const activeTab = ref('stt')

onMounted(async () => {
  lang.value = await getSetting('lang', 'en-US')
})

watch(lang, async (value) => {
  await setSetting('lang', value)
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      chrome.tabs.sendMessage(tab.id, { type: 'TTS_LANG', lang: value }).catch(() => {})
    })
  })
})
</script>

<style>
:root {
  --bg:         #0d0f14;
  --surface:    #161820;
  --surface-2:  #1e2028;
  --border:     #2a2d3a;
  --text:       #dde1f0;
  --text-muted: #5a5f75;
  --accent:     #e94560;
  --accent-dim: #b8364e;
  --radius:     6px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 13px;
  background: var(--bg);
  color: var(--text);
  width: 100%;
  min-height: 100vh;
  line-height: 1.5;
}

button {
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
}

.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 12px 16px 0;
}

.header-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.logo {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.tabs {
  display: flex;
}

.tab {
  flex: 1;
  padding: 8px 0;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
  border-bottom: 2px solid transparent;
  transition: color 0.15s, border-color 0.15s;
}

.tab.active {
  color: var(--text);
  border-bottom-color: var(--accent);
}

.tab:hover:not(.active) {
  color: var(--text);
}

.main {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
