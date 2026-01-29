document.addEventListener('DOMContentLoaded', async () => {
  const toggle = document.getElementById('darkModeToggle');
  const statusText = document.getElementById('statusText');
  const filterPreset = document.getElementById('filterPreset');
  const brightnessSlider = document.getElementById('brightnessSlider');
  const brightnessValue = document.getElementById('brightnessValue');
  const contrastSlider = document.getElementById('contrastSlider');
  const contrastValue = document.getElementById('contrastValue');
  const scheduledToggle = document.getElementById('scheduledToggle');
  const scheduleType = document.getElementById('scheduleType');
  const scheduleSettings = document.getElementById('scheduleSettings');
  const customHours = document.getElementById('customHours');
  const startTime = document.getElementById('startTime');
  const endTime = document.getElementById('endTime');

  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Check if tab URL is accessible
  if (!tab.url || (!tab.url.startsWith('http://') && !tab.url.startsWith('https://'))) {
    statusText.textContent = 'Not available on this page';
    toggle.disabled = true;
    return;
  }
  
  const siteKey = new URL(tab.url).hostname;

  // Load saved settings for this site
  const result = await chrome.storage.local.get([siteKey, 'globalSettings']);
  const siteSettings = result[siteKey] || { enabled: false, preset: 'classic', brightness: 100, contrast: 100 };
  const globalSettings = result.globalSettings || { scheduled: false, scheduleType: 'sunset', startTime: '18:00', endTime: '06:00' };

  // Initialize UI
  toggle.checked = siteSettings.enabled || false;
  filterPreset.value = siteSettings.preset || 'classic';
  brightnessSlider.value = siteSettings.brightness || 100;
  brightnessValue.textContent = siteSettings.brightness || 100;
  contrastSlider.value = siteSettings.contrast || 100;
  contrastValue.textContent = siteSettings.contrast || 100;
  scheduledToggle.checked = globalSettings.scheduled || false;
  scheduleType.value = globalSettings.scheduleType || 'sunset';
  startTime.value = globalSettings.startTime || '18:00';
  endTime.value = globalSettings.endTime || '06:00';

  if (scheduledToggle.checked) {
    scheduleSettings.style.display = 'flex';
    if (scheduleType.value === 'custom') {
      customHours.style.display = 'flex';
    }
  }

  statusText.textContent = toggle.checked ? 'Dark Mode: ON' : 'Dark Mode: OFF';

  // Toggle dark mode
  toggle.addEventListener('change', async () => {
    const enabled = toggle.checked;
    await updateDarkMode(enabled);
  });

  // Filter preset change
  filterPreset.addEventListener('change', async () => {
    if (toggle.checked) {
      await updateDarkMode(true);
    }
  });

  // Brightness slider
  brightnessSlider.addEventListener('input', async (e) => {
    brightnessValue.textContent = e.target.value;
    if (toggle.checked) {
      await updateDarkMode(true);
    }
  });

  // Contrast slider
  contrastSlider.addEventListener('input', async (e) => {
    contrastValue.textContent = e.target.value;
    if (toggle.checked) {
      await updateDarkMode(true);
    }
  });

  // Scheduled dark mode toggle
  scheduledToggle.addEventListener('change', async () => {
    const enabled = scheduledToggle.checked;
    scheduleSettings.style.display = enabled ? 'flex' : 'none';
    
    await chrome.storage.local.set({
      globalSettings: {
        ...globalSettings,
        scheduled: enabled
      }
    });

    if (enabled) {
      try {
        await chrome.runtime.sendMessage({ action: 'updateSchedule' });
      } catch (error) {
        // Background script might not be loaded yet
        console.log('Background script not available:', error);
      }
    }
  });

  // Schedule type change
  scheduleType.addEventListener('change', async () => {
    customHours.style.display = scheduleType.value === 'custom' ? 'flex' : 'none';
    
    await chrome.storage.local.set({
      globalSettings: {
        ...globalSettings,
        scheduleType: scheduleType.value
      }
    });

    if (scheduledToggle.checked) {
      try {
        await chrome.runtime.sendMessage({ action: 'updateSchedule' });
      } catch (error) {
        // Background script might not be loaded yet
        console.log('Background script not available:', error);
      }
    }
  });

  // Time inputs
  startTime.addEventListener('change', async () => {
    await chrome.storage.local.set({
      globalSettings: {
        ...globalSettings,
        startTime: startTime.value
      }
    });

    if (scheduledToggle.checked) {
      try {
        await chrome.runtime.sendMessage({ action: 'updateSchedule' });
      } catch (error) {
        // Background script might not be loaded yet
        console.log('Background script not available:', error);
      }
    }
  });

  endTime.addEventListener('change', async () => {
    await chrome.storage.local.set({
      globalSettings: {
        ...globalSettings,
        endTime: endTime.value
      }
    });

    if (scheduledToggle.checked) {
      try {
        await chrome.runtime.sendMessage({ action: 'updateSchedule' });
      } catch (error) {
        // Background script might not be loaded yet
        console.log('Background script not available:', error);
      }
    }
  });

  async function updateDarkMode(enabled) {
    const settings = {
      enabled,
      preset: filterPreset.value,
      brightness: parseInt(brightnessSlider.value),
      contrast: parseInt(contrastSlider.value)
    };

    await chrome.storage.local.set({ [siteKey]: settings });
    statusText.textContent = enabled ? 'Dark Mode: ON' : 'Dark Mode: OFF';

    try {
      await chrome.tabs.sendMessage(tab.id, {
        action: 'toggleDarkMode',
        enabled: enabled,
        settings: settings
      });
    } catch (error) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });

      setTimeout(async () => {
        await chrome.tabs.sendMessage(tab.id, {
          action: 'toggleDarkMode',
          enabled: enabled,
          settings: settings
        });
      }, 100);
    }
  }
});
