// Insertion de texte dans le champ actif de la page.
// execCommand('insertText') passe par le pipeline d'édition du navigateur :
// il déclenche les événements attendus par React, Vue, etc. et garde l'annulation (Ctrl+Z).
// Il est déprécié mais toujours pris en charge ; on garde une insertion manuelle en secours.

export function isEditable(el) {
  if (!el) return false
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable === true
}

export function injectText(text, doc = document) {
  const el = doc.activeElement
  if (!isEditable(el)) return false

  if (typeof doc.execCommand === 'function' && doc.execCommand('insertText', false, text)) {
    return true
  }

  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
    const start = el.selectionStart ?? el.value.length
    const end = el.selectionEnd ?? el.value.length
    el.value = el.value.slice(0, start) + text + el.value.slice(end)
    el.selectionStart = el.selectionEnd = start + text.length
    el.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  }

  const sel = doc.getSelection()
  if (!sel || sel.rangeCount === 0) return false
  const range = sel.getRangeAt(0)
  range.deleteContents()
  range.insertNode(doc.createTextNode(text))
  range.collapse(false)
  sel.removeAllRanges()
  sel.addRange(range)
  el.dispatchEvent(new Event('input', { bubbles: true }))
  return true
}
