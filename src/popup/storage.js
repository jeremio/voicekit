const HISTORY_KEY = 'sttHistory'
const MAX_ENTRIES = 50

export async function loadHistory() {
  const data = await chrome.storage.local.get(HISTORY_KEY)
  return data[HISTORY_KEY] ?? []
}

export async function saveEntry(text) {
  const history = await loadHistory()
  const entry = {
    id: Date.now().toString(),
    text,
    createdAt: new Date().toISOString(),
  }
  const updated = [entry, ...history].slice(0, MAX_ENTRIES)
  await chrome.storage.local.set({ [HISTORY_KEY]: updated })
  return entry
}

export async function deleteEntry(id) {
  const history = await loadHistory()
  const updated = history.filter((e) => e.id !== id)
  await chrome.storage.local.set({ [HISTORY_KEY]: updated })
}

export async function clearHistory() {
  await chrome.storage.local.set({ [HISTORY_KEY]: [] })
}

export async function getSetting(key, fallback) {
  const data = await chrome.storage.local.get(key)
  return data[key] ?? fallback
}

export async function setSetting(key, value) {
  await chrome.storage.local.set({ [key]: value })
}
