# VoiceKit

Chrome extension combining text-to-speech and speech-to-text, built with Vue 3 + Vite.

## Features

- **STT — Dictate**: Record your voice via the popup, transcription appears in real time. Text is saved to history and can be injected into the active field on the page.
- **TTS — Read**: Select any text on any page to have it read aloud. Configurable rate, pitch and volume. Also supports manual input in the popup.

## Tech stack

- Chrome Extension Manifest v3
- Vue 3 (Composition API)
- Vite (build)
- Web Speech API (SpeechRecognition + SpeechSynthesis)
- chrome.storage.local (history persistence)

## Project structure

```
voicekit/
├── manifest.json
├── vite.config.js
├── package.json
├── src/
│   ├── popup/
│   │   ├── index.html
│   │   ├── main.js
│   │   ├── App.vue
│   │   ├── storage.js
│   │   └── components/
│   │       ├── SttPanel.vue
│   │       ├── TtsPanel.vue
│   │       └── History.vue
│   ├── background/
│   │   └── background.js
│   └── content/
│       └── content.js
└── public/
    └── icons/
```

## Setup

```bash
npm install
npm run build
```

Load the `dist/` folder as an unpacked extension in `chrome://extensions`.

For development with auto-rebuild:

```bash
npm run dev
```

## Notes

- SpeechRecognition only works in Chrome/Edge (Chromium-based browsers).
- The extension requires microphone permission for STT (requested at first use).
- History is capped at 50 entries and stored locally via `chrome.storage.local`.
- TTS is disabled automatically when you deselect text.
