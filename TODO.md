# TODO

## High priority

- [ ] Add real icons (16x16, 48x48, 128x128) in `public/icons/`
- [ ] Test SpeechRecognition in popup context (Chrome may require an offscreen document for persistent recording)
- [ ] Handle microphone permission denial gracefully in SttPanel
- [ ] Test text injection on major sites (Gmail, Notion, Google Docs)

## Features

- [ ] Language selector (en-US / en-GB / fr-FR)
- [ ] Export history as .txt file
- [ ] Clear all history button
- [ ] Search/filter in history
- [ ] Keyboard shortcut to toggle recording (chrome.commands API)
- [ ] Visual indicator on the page when TTS is active (badge or overlay)
- [ ] Option to auto-inject transcription without clicking the button

## Technical

- [ ] Investigate offscreen document for persistent STT recording (popup closes on click-away)
- [ ] Add chrome.commands for keyboard shortcut toggle
- [ ] Improve voice selection for TTS (expose voice list in settings)
- [ ] Handle SpeechRecognition `no-speech` error with user-friendly message
- [ ] Add lint config (ESLint + vue plugin)

## Known limitations

- SpeechRecognition stops if the popup loses focus (popup is a page, not a persistent worker)
- TTS voice selection depends on voices installed in the OS
- Injection into Google Docs (canvas-based) is not supported
