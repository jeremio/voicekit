import { beforeEach, describe, expect, it } from 'vitest'
import { clearHistory, deleteEntry, getSetting, loadHistory, saveEntry, setSetting } from '../src/popup/storage.js'

// Faux chrome.storage.local en memoire
let store
beforeEach(() => {
  store = {}
  globalThis.chrome = {
    storage: {
      local: {
        get: async key => (typeof key === 'string' ? { [key]: store[key] } : Object.fromEntries(key.map(k => [k, store[k]]))),
        set: async (obj) => { Object.assign(store, obj) },
      },
    },
  }
})

describe('historique', () => {
  it('ajoute en tete et plafonne a 50 entrees', async () => {
    for (let i = 0; i < 55; i++) await saveEntry(`t${i}`)
    const h = await loadHistory()
    expect(h).toHaveLength(50)
    expect(h[0].text).toBe('t54')
  })

  it('supprime une entree puis vide tout', async () => {
    const e = await saveEntry('a')
    await saveEntry('b')
    await deleteEntry(e.id)
    expect((await loadHistory()).map(x => x.text)).toEqual(['b'])
    await clearHistory()
    expect(await loadHistory()).toEqual([])
  })
})

describe('reglages', () => {
  it('renvoie la valeur par defaut puis la valeur enregistree', async () => {
    expect(await getSetting('ttsEnabled', false)).toBe(false)
    await setSetting('ttsEnabled', true)
    expect(await getSetting('ttsEnabled', false)).toBe(true)
  })
})
