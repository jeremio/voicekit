<template>
  <div v-if="entries.length > 0" class="history">
    <div class="history-header">
      <span class="history-title">History</span>
      <span class="badge">{{ entries.length }}</span>
      <button class="clear-all" @click="$emit('clear')">Clear all</button>
    </div>
    <ul class="list">
      <li v-for="entry in entries" :key="entry.id" class="item">
        <div class="item-top">
          <span class="item-date">{{ formatDate(entry.createdAt) }}</span>
          <div class="item-actions">
            <button class="item-btn" @click="$emit('copy', entry.text)">Copy</button>
            <button class="item-btn item-btn--danger" @click="$emit('delete', entry.id)">Delete</button>
          </div>
        </div>
        <p class="item-text">{{ entry.text }}</p>
      </li>
    </ul>
  </div>
  <div v-else class="empty">
    <p>No recordings yet.</p>
  </div>
</template>

<script setup>
defineProps({ entries: { type: Array, default: () => [] } })
defineEmits(['delete', 'copy', 'clear'])

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}
</script>

<style scoped>
.history {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-top: 1px solid var(--border);
  padding-top: 10px;
  gap: 6px;
}

.empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 12px;
  border-top: 1px solid var(--border);
  padding-top: 10px;
}

.history-header {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.history-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.badge {
  font-size: 10px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--text-muted);
  padding: 1px 6px;
  border-radius: 999px;
}

.clear-all {
  margin-left: auto;
  font-size: 11px;
  color: var(--text-muted);
  background: none;
  border: none;
  padding: 0;
  transition: color 0.15s;
}

.clear-all:hover {
  color: var(--accent);
}

.list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 1px;
  overflow-y: auto;
  flex: 1;
}

.list::-webkit-scrollbar { width: 4px; }
.list::-webkit-scrollbar-track { background: transparent; }
.list::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

.item {
  padding: 8px 10px;
  border-radius: var(--radius);
  transition: background 0.1s;
}

.item:hover {
  background: var(--surface);
}

.item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 3px;
}

.item-date {
  font-size: 10px;
  color: var(--text-muted);
}

.item-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.item:hover .item-actions {
  opacity: 1;
}

.item-text {
  font-size: 12px;
  color: var(--text);
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.item-btn {
  padding: 2px 8px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: transparent;
  color: var(--text-muted);
  font-size: 10px;
  transition: all 0.15s;
}

.item-btn:hover {
  color: var(--text);
  border-color: #4a4f66;
}

.item-btn--danger:hover {
  color: var(--accent);
  border-color: var(--accent);
}
</style>
