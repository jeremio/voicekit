<template>
  <div class="history" v-if="entries.length > 0">
    <div class="history-header">
      <span class="history-title">History</span>
      <span class="history-count">{{ entries.length }}</span>
    </div>
    <ul class="history-list">
      <li
        v-for="entry in entries"
        :key="entry.id"
        class="history-item"
      >
        <div class="entry-meta">{{ formatDate(entry.createdAt) }}</div>
        <p class="entry-text">{{ entry.text }}</p>
        <div class="entry-actions">
          <button @click="copy(entry.text)" class="entry-btn">Copy</button>
          <button @click="$emit('delete', entry.id)" class="entry-btn danger">Delete</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
defineProps({
  entries: {
    type: Array,
    default: () => [],
  },
})

defineEmits(['delete'])

async function copy(text) {
  await navigator.clipboard.writeText(text)
}

function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<style scoped>
.history {
  border-top: 1px solid #0f3460;
  padding-top: 12px;
}

.history-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.history-title {
  font-size: 12px;
  font-weight: 600;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.history-count {
  font-size: 11px;
  background: #0f3460;
  color: #aaa;
  padding: 1px 6px;
  border-radius: 10px;
}

.history-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 160px;
  overflow-y: auto;
}

.history-list::-webkit-scrollbar {
  width: 4px;
}

.history-list::-webkit-scrollbar-track {
  background: transparent;
}

.history-list::-webkit-scrollbar-thumb {
  background: #0f3460;
  border-radius: 2px;
}

.history-item {
  background: #0f3460;
  border-radius: 6px;
  padding: 8px 10px;
}

.entry-meta {
  font-size: 10px;
  color: #666;
  margin-bottom: 4px;
}

.entry-text {
  font-size: 12px;
  line-height: 1.5;
  color: #ccc;
  white-space: pre-wrap;
  word-break: break-word;
  margin-bottom: 6px;
}

.entry-actions {
  display: flex;
  gap: 6px;
}

.entry-btn {
  padding: 2px 10px;
  border: 1px solid #1a4a7a;
  border-radius: 4px;
  background: transparent;
  color: #aaa;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.2s;
}

.entry-btn:hover {
  background: #1a4a7a;
  color: white;
}

.entry-btn.danger:hover {
  background: #3d1a1a;
  border-color: #e94560;
  color: #e94560;
}
</style>
