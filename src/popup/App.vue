<template>
  <div class="app">
    <header class="app-header">
      <h1 class="app-title">VoiceKit</h1>
      <div class="app-tabs">
        <button
          class="tab"
          :class="{ active: activeTab === 'stt' }"
          @click="activeTab = 'stt'"
        >
          Dictate
        </button>
        <button
          class="tab"
          :class="{ active: activeTab === 'tts' }"
          @click="activeTab = 'tts'"
        >
          Read
        </button>
      </div>
    </header>

    <main class="app-main">
      <SttPanel v-if="activeTab === 'stt'" />
      <TtsPanel v-else />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import SttPanel from './components/SttPanel.vue'
import TtsPanel from './components/TtsPanel.vue'

const activeTab = ref('stt')
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: system-ui, sans-serif;
  font-size: 14px;
  background: #1a1a2e;
  color: #e0e0e0;
  width: 340px;
  min-height: 420px;
}

.app {
  display: flex;
  flex-direction: column;
  min-height: 420px;
}

.app-header {
  padding: 12px 16px 0;
  background: #16213e;
  border-bottom: 1px solid #0f3460;
}

.app-title {
  font-size: 16px;
  font-weight: 700;
  color: #e94560;
  margin-bottom: 10px;
  letter-spacing: 1px;
}

.app-tabs {
  display: flex;
  gap: 4px;
}

.tab {
  flex: 1;
  padding: 8px;
  border: none;
  background: transparent;
  color: #888;
  cursor: pointer;
  font-size: 13px;
  border-bottom: 2px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}

.tab.active {
  color: #e94560;
  border-bottom-color: #e94560;
}

.tab:hover:not(.active) {
  color: #ccc;
}

.app-main {
  flex: 1;
  padding: 16px;
}
</style>
