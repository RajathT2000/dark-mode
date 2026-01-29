// Minimal background script for testing
console.log('Background script loaded successfully');

// Handle keyboard shortcut
chrome.commands.onCommand.addListener(async (command) => {
  console.log('Command received:', command);
  if (command === 'toggle-dark-mode') {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && tab.url && (tab.url.startsWith('http://') || tab.url.startsWith('https://'))) {
        const siteKey = new URL(tab.url).hostname;
        const result = await chrome.storage.local.get([siteKey]);
        const currentSettings = result[siteKey] || { enabled: false };
        const newState = !currentSettings.enabled;

        await chrome.storage.local.set({
          [siteKey]: { ...currentSettings, enabled: newState }
        });

        try {
          await chrome.tabs.sendMessage(tab.id, {
            action: 'toggleDarkMode',
            enabled: newState,
            settings: { ...currentSettings, enabled: newState }
          });
        } catch (error) {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
          });
          setTimeout(async () => {
            await chrome.tabs.sendMessage(tab.id, {
              action: 'toggleDarkMode',
              enabled: newState,
              settings: { ...currentSettings, enabled: newState }
            });
          }, 100);
        }
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }
});
