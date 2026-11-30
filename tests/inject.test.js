// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { injectText, isEditable } from '../src/content/inject.js'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('isEditable', () => {
  it('reconnait input, textarea et contentEditable', () => {
    document.body.innerHTML = '<input id="i"><textarea id="t"></textarea><div id="d" contenteditable="true"></div><p id="p"></p>'
    expect(isEditable(document.getElementById('i'))).toBe(true)
    expect(isEditable(document.getElementById('t'))).toBe(true)
    expect(isEditable(document.getElementById('p'))).toBe(false)
    expect(isEditable(null)).toBe(false)
  })
})

describe('injectText', () => {
  it('passe par execCommand quand il est disponible', () => {
    document.body.innerHTML = '<input id="i">'
    document.getElementById('i').focus()
    document.execCommand = vi.fn(() => true)
    expect(injectText('bonjour')).toBe(true)
    expect(document.execCommand).toHaveBeenCalledWith('insertText', false, 'bonjour')
  })

  it('insere a la position du curseur en secours, avec un evenement input', () => {
    document.body.innerHTML = '<input id="i" value="ab">'
    const el = document.getElementById('i')
    el.focus()
    el.setSelectionRange(1, 1)
    document.execCommand = vi.fn(() => false)
    const onInput = vi.fn()
    el.addEventListener('input', onInput)
    expect(injectText('X')).toBe(true)
    expect(el.value).toBe('aXb')
    expect(el.selectionStart).toBe(2)
    expect(onInput).toHaveBeenCalledOnce()
  })

  it('remplace la selection dans un textarea', () => {
    document.body.innerHTML = '<textarea id="t">hello world</textarea>'
    const el = document.getElementById('t')
    el.focus()
    el.setSelectionRange(6, 11)
    document.execCommand = vi.fn(() => false)
    injectText('there')
    expect(el.value).toBe('hello there')
  })

  it('ne fait rien sans champ editable actif', () => {
    document.body.innerHTML = '<p>texte</p>'
    document.execCommand = vi.fn(() => true)
    expect(injectText('x')).toBe(false)
    expect(document.execCommand).not.toHaveBeenCalled()
  })
})
