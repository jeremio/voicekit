<template>
  <div class="settings-panel">
    <section class="section">
      <p class="section-title">Voice — Read aloud</p>
      <p class="section-desc">Applied when reading selected text or manual input.</p>
      <div class="sliders">
        <div class="slider-row">
          <label>Rate</label>
          <input v-model.number="settings.rate" type="range" min="0.5" max="2" step="0.1" @change="save" />
          <span class="val">{{ settings.rate }}</span>
        </div>
        <div class="slider-row">
          <label>Pitch</label>
          <input v-model.number="settings.pitch" type="range" min="0.5" max="2" step="0.1" @change="save" />
          <span class="val">{{ settings.pitch }}</span>
        </div>
      </div>
      <button class="reset-btn" @click="reset">Reset to defaults</button>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getSetting, setSetting } from '../storage.js'

const DEFAULTS = { rate: 0.9, pitch: 1.1 }

const settings = ref({ ...DEFAULTS })

onMounted(async () => {
  const saved = await getSetting('ttsSettings', null)
  if (saved) settings.value = { rate: saved.rate ?? DEFAULTS.rate, pitch: saved.pitch ?? DEFAULTS.pitch }
})

async function save() {
  await setSetting('ttsSettings', settings.value)
}

async function reset() {
  settings.value = { ...DEFAULTS }
  await save()
}
</script>

<style scoped>
.settings-panel {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
}

.section-desc {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: -6px;
}

.sliders {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.slider-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.slider-row label {
  width: 46px;
  font-size: 12px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.slider-row input[type="range"] {
  flex: 1;
  accent-color: var(--accent);
}

.val {
  width: 26px;
  text-align: right;
  font-size: 11px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.reset-btn {
  align-self: flex-start;
  padding: 5px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: transparent;
  color: var(--text-muted);
  font-size: 11px;
  transition: all 0.15s;
}

.reset-btn:hover {
  color: var(--text);
  border-color: #4a4f66;
}
</style>
