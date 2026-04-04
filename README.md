# VoiceKit

Chrome extension that combines speech-to-text and text-to-speech, built with Vue 3 + Vite and the Web Speech API.

## Screenshots

![Dictate tab](assets/screenshot-dictate.png)
![Read tab](assets/screenshot-read.png)

## Features

**Dictate** — Record your voice and get a real-time transcription.
- Inject text directly into any field on the page
- Copy to clipboard
- Automatic transcription history

**Read** — Select text on any page to hear it read aloud.
- Toggle auto-read on selection
- Manual text input
- EN / FR language support

**Settings** — Adjust reading rate and pitch.

## Installation

### From a release (recommended)

1. Download the latest `voicekit.zip` from the [Releases](../../releases) page
2. Unzip it
3. Open `chrome://extensions` in Chrome
4. Enable **Developer mode** (top right)
5. Click **Load unpacked** and select the unzipped folder

### From source

```bash
git clone https://github.com/jeremio/voicekit.git
cd voicekit
npm install
npm run build
```

Then load the `dist/` folder as an unpacked extension.

## Requirements

- Chrome or any Chromium-based browser (Edge, Brave, Arc...)
- Microphone access granted per site for dictation

## Notes

- No data leaves your device — everything runs locally via the Web Speech API.
- Microphone permission is requested per site by the content script (Chrome requirement).
- History is capped at 50 entries and stored in `chrome.storage.local`.
- TTS voice quality depends on voices installed on your OS.
- Injection does not work on `chrome://` pages or canvas-based editors (Google Docs).

## Tech stack

- Vue 3 (Composition API) + Vite
- Chrome Extension Manifest v3
- Web Speech API (SpeechRecognition + SpeechSynthesis)
- chrome.storage.local, chrome.sidePanel
