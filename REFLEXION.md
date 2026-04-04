# Reflexion

Notes techniques et décisions d'architecture.

## Décisions prises

### Manifest v3 uniquement
Les 3 projets d'origine mélangeaient MV2 et MV3. MV2 est deprecated et sera supprimé par Chrome. Tout le projet repart en MV3.

### Web Speech API plutôt qu'OpenAI Whisper
Le projet `voice2text` utilisait OpenAI Whisper pour la transcription. Avantages de rester sur le natif :
- Pas de clé API, pas de coût
- Transcription en temps réel (streaming, pas de délai post-enregistrement)
- Pas de données audio envoyées à un tiers
Inconvénient : précision inférieure sur les accents et termes techniques.

### SpeechRecognition dans le popup
La reconnaissance vocale tourne dans la page popup (pas dans le service worker, qui n'a pas accès aux Web APIs). Limitation connue : si l'utilisateur clique en dehors du popup, il se ferme et la reconnaissance s'arrête. Solution possible : offscreen document (voir TODO).

### Vue 3 Composition API
Cohérent avec le reste des projets de l'utilisateur. Le projet `Voice2Text` (React) n'était qu'un starter CodeSandbox, pas une base solide à conserver.

### chrome.storage.local pour l'historique
Préféré à localStorage (inaccessible dans les service workers MV3) et à chrome.storage.sync (quota trop bas pour de l'historique de texte).

### Injection dans le champ actif
L'injection gère `<input>`, `<textarea>` et les éléments `contenteditable`. Google Docs (rendu canvas) n'est pas supportable sans instrumentation spécifique.

## Problèmes potentiels identifiés

### Popup et SpeechRecognition
Chrome peut refuser de démarrer SpeechRecognition depuis une extension popup. Si c'est le cas, la solution propre est de créer un offscreen document dédié qui tourne en arrière-plan et relaie les résultats via messages.

Référence : https://developer.chrome.com/docs/extensions/reference/api/offscreen

### Voix TTS selon l'OS
`window.speechSynthesis.getVoices()` retourne des voix différentes selon l'OS et la version de Chrome. Sur Linux, les voix disponibles peuvent être limitées ou absentes. À documenter dans le README.

### Injection et frameworks JS
Sur les sites utilisant React, Vue ou Angular, modifier `input.value` directement ne déclenche pas toujours les event listeners du framework. Le dispatch de `new Event('input', { bubbles: true })` couvre la majorité des cas mais pas tous (React utilise un système d'événements synthétiques).

## Ce qui a été volontairement exclu

- Post-traitement GPT (était dans `voice2text`) : ajoute une dépendance payante et de la complexité. Peut être ajouté plus tard en option.
- Notes nommées : l'historique automatique (option B) suffit pour une v1.
- Support Firefox : SpeechRecognition n'est pas disponible dans Firefox sans flag expérimental.
