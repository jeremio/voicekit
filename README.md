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

**Read** — Hear text read aloud.
- Optional auto-read on selection (off by default)
- Manual text input

**Languages** — EN / ES / FR / DE, for both dictation and reading.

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
npm ci
npm run build
```

Then load the `dist/` folder as an unpacked extension.

## Requirements

- Chrome or any Chromium-based browser (Edge, Brave, Arc...)
- Microphone access granted per site for dictation

## Notes

- **Dictation is not local**: Chrome's Web Speech API sends the audio to Google's servers for recognition. Text-to-speech uses the voices installed on your OS.
- Microphone permission is requested per site by the content script (Chrome requirement). It is granted **to the website itself**, which can then use the microphone on its own: revoke it from the site settings (padlock icon) if needed.
- Settings (auto-read, language) are shared by all tabs through `chrome.storage`.
- History is capped at 50 entries and stored in `chrome.storage.local`.
- TTS voice quality depends on voices installed on your OS.
- Injection uses `document.execCommand('insertText')` (works with React/Vue fields and keeps undo), with a manual fallback. It does not work on `chrome://` pages or canvas-based editors (Google Docs).
- Pages opened before the extension was installed must be refreshed.

## Tech stack

- Vue 3 (Composition API) + Vite
- Chrome Extension Manifest v3
- Web Speech API (SpeechRecognition + SpeechSynthesis)
- chrome.storage.local, chrome.sidePanel
