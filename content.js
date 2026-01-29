(function() {
  'use strict';

  // Get current site hostname
  const siteKey = window.location.hostname;
  const DARK_MODE_CLASS = 'smart-dark-mode-active';

  // Filter presets
  const FILTER_PRESETS = {
    classic: 'invert(1) hue-rotate(180deg)',
    sepia: 'sepia(1) brightness(0.8) contrast(1.1)',
    'high-contrast': 'invert(1) hue-rotate(180deg) contrast(1.3) brightness(0.9)',
    custom: 'invert(1) hue-rotate(180deg)'
  };

  let currentSettings = {
    enabled: false,
    preset: 'classic',
    brightness: 100,
    contrast: 100
  };

  // Initialize dark mode state from storage
  chrome.storage.local.get([siteKey], (result) => {
    if (result[siteKey]) {
      currentSettings = { ...currentSettings, ...result[siteKey] };
      if (currentSettings.enabled) {
        applyDarkMode();
      }
    }
  });

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggleDarkMode') {
      currentSettings = { ...currentSettings, ...request.settings, enabled: request.enabled };
      if (request.enabled) {
        applyDarkMode();
      } else {
        removeDarkMode();
      }
      sendResponse({ success: true });
    }
    return true;
  });

  function getFilterString() {
    let baseFilter = FILTER_PRESETS[currentSettings.preset] || FILTER_PRESETS.classic;
    
    // Add brightness and contrast adjustments
    const brightness = currentSettings.brightness / 100;
    const contrast = currentSettings.contrast / 100;
    
    // Combine base filter with brightness/contrast
    // Remove existing brightness/contrast from preset if any, then add new ones
    let filter = baseFilter;
    
    // Append brightness and contrast
    filter += ` brightness(${brightness}) contrast(${contrast})`;
    
    return filter;
  }

  function applyDarkMode() {
    if (document.documentElement.classList.contains(DARK_MODE_CLASS)) {
      // Update existing filter
      document.documentElement.style.filter = getFilterString();
      protectMediaElements();
      return;
    }

    document.documentElement.classList.add(DARK_MODE_CLASS);
    
    // Apply filter to html element
    document.documentElement.style.transition = 'filter 0.3s ease';
    document.documentElement.style.filter = getFilterString();
    
    // Protect images, videos, and pictures with reverse filter
    protectMediaElements();
    
    // Watch for dynamically added media elements
    observeMediaElements();
  }

  function removeDarkMode() {
    document.documentElement.classList.remove(DARK_MODE_CLASS);
    document.documentElement.style.filter = '';
    
    // Remove protection from media elements
    const mediaElements = document.querySelectorAll('img, video, picture');
    mediaElements.forEach(el => {
      el.style.filter = '';
    });
  }

  function protectMediaElements() {
    const mediaElements = document.querySelectorAll('img, video, picture');
    const brightness = currentSettings.brightness / 100;
    const contrast = currentSettings.contrast / 100;
    
    mediaElements.forEach(el => {
      el.style.transition = 'filter 0.3s ease';
      // Reverse the main filter to keep images natural
      // The main filter includes invert(1) hue-rotate(180deg), so we reverse it
      // We also need to reverse brightness/contrast adjustments
      el.style.filter = `invert(1) hue-rotate(180deg) brightness(${1/brightness}) contrast(${1/contrast})`;
    });
  }

  function observeMediaElements() {
    // Use MutationObserver to watch for dynamically added media elements
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) { // Element node
            // Check if the added node is a media element
            if (node.tagName === 'IMG' || node.tagName === 'VIDEO' || node.tagName === 'PICTURE') {
              const brightness = currentSettings.brightness / 100;
              const contrast = currentSettings.contrast / 100;
              node.style.transition = 'filter 0.3s ease';
              node.style.filter = `invert(1) hue-rotate(180deg) brightness(${1/brightness}) contrast(${1/contrast})`;
            }
            
            // Check for media elements within the added node
            const mediaElements = node.querySelectorAll?.('img, video, picture');
            if (mediaElements) {
              const brightness = currentSettings.brightness / 100;
              const contrast = currentSettings.contrast / 100;
              mediaElements.forEach(el => {
                el.style.transition = 'filter 0.3s ease';
                el.style.filter = `invert(1) hue-rotate(180deg) brightness(${1/brightness}) contrast(${1/contrast})`;
              });
            }
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Apply on page load if needed
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      chrome.storage.local.get([siteKey], (result) => {
        if (result[siteKey] && result[siteKey].enabled) {
          currentSettings = { ...currentSettings, ...result[siteKey] };
          protectMediaElements();
        }
      });
    });
  } else {
    chrome.storage.local.get([siteKey], (result) => {
      if (result[siteKey] && result[siteKey].enabled) {
        currentSettings = { ...currentSettings, ...result[siteKey] };
        protectMediaElements();
      }
    });
  }
})();
