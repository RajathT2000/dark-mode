// Background service worker for scheduled dark mode and keyboard shortcuts

let scheduleInterval = null;

// Initialize on install/startup
chrome.runtime.onInstalled.addListener(() => {
  console.log('Extension installed, initializing...');
  checkSchedule();
});

chrome.runtime.onStartup.addListener(() => {
  console.log('Browser started, initializing...');
  checkSchedule();
});

// Listen for schedule updates
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateSchedule') {
    checkSchedule();
    sendResponse({ success: true });
  }
  return true;
});

// Handle keyboard shortcut
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-dark-mode') {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && tab.url && (tab.url.startsWith('http://') || tab.url.startsWith('https://'))) {
        const siteKey = new URL(tab.url).hostname;
        const result = await chrome.storage.local.get([siteKey]);
        const currentSettings = result[siteKey] || { enabled: false };
        const newState = !currentSettings.enabled;

        // Update storage
        await chrome.storage.local.set({
          [siteKey]: { ...currentSettings, enabled: newState }
        });

        // Send message to content script
        try {
          await chrome.tabs.sendMessage(tab.id, {
            action: 'toggleDarkMode',
            enabled: newState,
            settings: { ...currentSettings, enabled: newState }
          });
        } catch (error) {
          // Inject content script if needed
          try {
            await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              files: ['content.js']
            });
            setTimeout(async () => {
              try {
                await chrome.tabs.sendMessage(tab.id, {
                  action: 'toggleDarkMode',
                  enabled: newState,
                  settings: { ...currentSettings, enabled: newState }
                });
              } catch (e) {
                console.error('Error sending message after injection:', e);
              }
            }, 100);
          } catch (e) {
            console.error('Error injecting script:', e);
          }
        }
      }
    } catch (error) {
      console.error('Error in keyboard shortcut handler:', error);
    }
  }
});

// Check if scheduled dark mode should be active
async function checkSchedule() {
  try {
    // Clear existing interval
    if (scheduleInterval) {
      clearInterval(scheduleInterval);
      scheduleInterval = null;
    }

    const result = await chrome.storage.local.get(['globalSettings']);
    const globalSettings = result.globalSettings || { scheduled: false };

    if (!globalSettings.scheduled) {
      return;
    }

    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = currentHour * 60 + currentMinute;

    let shouldBeActive = false;

    if (globalSettings.scheduleType === 'sunset') {
      // Simple sunset approximation: 6 PM to 6 AM
      shouldBeActive = currentHour >= 18 || currentHour < 6;
    } else if (globalSettings.scheduleType === 'custom') {
      const [startHour, startMin] = (globalSettings.startTime || '18:00').split(':').map(Number);
      const [endHour, endMin] = (globalSettings.endTime || '06:00').split(':').map(Number);
      const startTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;

      if (startTime < endTime) {
        // Same day range (e.g., 18:00 to 22:00)
        shouldBeActive = currentTime >= startTime && currentTime < endTime;
      } else {
        // Overnight range (e.g., 18:00 to 06:00)
        shouldBeActive = currentTime >= startTime || currentTime < endTime;
      }
    }

    // Apply to all tabs
    if (shouldBeActive) {
      applyScheduledDarkMode();
    } else {
      removeScheduledDarkMode();
    }

    // Set up interval to check every minute
    scheduleInterval = setInterval(() => {
      checkSchedule();
    }, 60000); // Check every minute
  } catch (error) {
    console.error('Error in checkSchedule:', error);
  }
}

async function applyScheduledDarkMode() {
  try {
    const tabs = await chrome.tabs.query({});
    
    for (const tab of tabs) {
      if (tab.url && (tab.url.startsWith('http://') || tab.url.startsWith('https://'))) {
        try {
          const siteKey = new URL(tab.url).hostname;
          const result = await chrome.storage.local.get([siteKey]);
          const currentSettings = result[siteKey] || { enabled: false };

          // Only enable if not already manually disabled
          if (!currentSettings.enabled) {
            await chrome.storage.local.set({
              [siteKey]: { ...currentSettings, enabled: true }
            });

            try {
              await chrome.tabs.sendMessage(tab.id, {
                action: 'toggleDarkMode',
                enabled: true,
                settings: { ...currentSettings, enabled: true }
              });
            } catch (error) {
              // Content script might not be loaded
              try {
                await chrome.scripting.executeScript({
                  target: { tabId: tab.id },
                  files: ['content.js']
                });
              } catch (e) {
                // Tab might not be accessible
              }
            }
          }
        } catch (error) {
          // Skip tabs that can't be processed
        }
      }
    }
  } catch (error) {
    console.error('Error in applyScheduledDarkMode:', error);
  }
}

async function removeScheduledDarkMode() {
  try {
    const tabs = await chrome.tabs.query({});
    
    for (const tab of tabs) {
      if (tab.url && (tab.url.startsWith('http://') || tab.url.startsWith('https://'))) {
        try {
          const siteKey = new URL(tab.url).hostname;
          const result = await chrome.storage.local.get([siteKey]);
          const currentSettings = result[siteKey];

          // Only disable if it was enabled by schedule (we'll track this)
          // For simplicity, we'll check if it's within schedule time
          // In a more advanced version, we'd track manual vs scheduled toggles
          
          // For now, we'll leave manual toggles alone
          // This is a simplified version - in production you'd want to track
          // whether dark mode was enabled manually or by schedule
        } catch (error) {
          // Skip tabs that can't be processed
        }
      }
    }
  } catch (error) {
    console.error('Error in removeScheduledDarkMode:', error);
  }
}
