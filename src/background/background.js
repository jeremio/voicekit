// Service worker — opens side panel on icon click.
// Les réglages (lecture auto, langue) sont lus par chaque onglet via chrome.storage.onChanged.

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
