# Smart Dark Mode Inverter Extension

A Chrome extension (Manifest V3) that intelligently inverts website colors to create a dark mode experience while preserving natural image colors. Now with advanced controls, scheduling, and smart detection!

## Features

### Core Features
- **Smart Color Inversion**: Applies customizable filters to create a dark mode effect
- **Image Protection**: Automatically reverses the filter on images, videos, and picture elements to maintain natural colors
- **Per-Site Persistence**: Remembers your preference for each website using Chrome's storage API
- **Smooth Transitions**: 0.3s CSS transitions for a pleasant user experience
- **Modern UI**: Clean, professional interface with intuitive controls

### Advanced Features (v2.0)
- **Brightness & Contrast Controls**: Adjustable sliders to fine-tune dark mode intensity (50-150%)
- **Multiple Filter Presets**: Choose from Classic Dark, Sepia Dark, High Contrast, or Custom
- **Scheduled Dark Mode**: Automatically enable dark mode based on time (sunset-to-sunrise or custom hours)
- **Keyboard Shortcut**: Quick toggle with `Ctrl+Shift+D` (or `Cmd+Shift+D` on Mac)
- **Visual Preview**: See how the page will look with dark mode before applying
- **Smart Detection**: Automatically detects if websites have native dark mode support

## Installation

### Step 1: Load the Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the folder containing this extension (the folder with `manifest.json`)

### Step 2: Pin the Extension (Optional)

1. Click the puzzle piece icon in Chrome's toolbar
2. Find "Smart Dark Mode Inverter" and click the pin icon to keep it accessible

## Usage

### Basic Usage

1. Navigate to any website (e.g., Wikipedia, Google Search)
2. Click the extension icon in your toolbar
3. Toggle the switch to turn Dark Mode ON or OFF
4. The extension will remember your preference for that specific site
5. Refresh the page - your dark mode setting will persist!

### Advanced Features

#### Brightness & Contrast Controls
- Use the sliders to adjust brightness (50-150%) and contrast (50-150%)
- Changes apply immediately when dark mode is active
- Settings are saved per-site

#### Filter Presets
- **Classic Dark**: Standard `invert(1) hue-rotate(180deg)` filter
- **Sepia Dark**: Warm sepia tone with reduced brightness
- **High Contrast**: Enhanced contrast for better readability
- **Custom**: Base classic filter with your brightness/contrast adjustments

#### Scheduled Dark Mode
1. Enable "Scheduled Dark Mode" toggle
2. Choose "Sunset to Sunrise" (6 PM - 6 AM) or "Custom Hours"
3. For custom hours, set start and end times
4. Dark mode will automatically activate during scheduled times

#### Keyboard Shortcut
- Press `Ctrl+Shift+D` (Windows/Linux) or `Cmd+Shift+D` (Mac) to quickly toggle dark mode on the current tab
- Works even when the popup is closed

#### Visual Preview
- Click the "Preview" button to see a screenshot of the current page with dark mode applied
- Opens in a new window for easy comparison

#### Smart Detection
- The extension automatically detects if a website has native dark mode support
- Shows a green indicator if native dark mode is detected
- Helps you decide whether to use the extension or the site's built-in dark mode

## Testing Instructions

### Test on Bright Websites

1. **Wikipedia Test**:
   - Go to [Wikipedia.org](https://www.wikipedia.org)
   - Open the extension popup
   - Toggle Dark Mode ON
   - Verify: White background becomes dark, text becomes light
   - Check images: They should remain in natural colors (not inverted)
   - Refresh the page: Dark mode should still be active

2. **Google Search Test**:
   - Go to [Google.com](https://www.google.com)
   - Perform a search (e.g., "dark mode")
   - Toggle Dark Mode ON
   - Verify: Search results page inverts to dark theme
   - Check images in search results: Should remain natural
   - Refresh: Setting persists

3. **Video Content Test**:
   - Go to a site with embedded videos (e.g., YouTube)
   - Toggle Dark Mode ON
   - Verify: Video players maintain natural colors

### Expected Behavior

✅ **Should Work**:
- Background colors invert (white → dark)
- Text colors invert (black → light)
- Images, videos, and pictures maintain natural colors
- Setting persists after page refresh
- Smooth transitions when toggling

❌ **Known Limitations**:
- Some complex web apps may have visual artifacts
- SVG graphics may appear inverted (by design)
- Some CSS backgrounds with images might not invert perfectly

## File Structure

```
darkmode/
├── manifest.json      # Extension manifest (Manifest V3)
├── popup.html        # Extension popup UI
├── popup.css         # Popup styling
├── popup.js          # Popup logic and communication
├── content.js        # Content script with smart inversion
├── background.js     # Background service worker for scheduling and shortcuts
└── README.md         # This file
```

## Technical Details

### Permissions Used

- `scripting`: To inject content scripts dynamically if needed
- `activeTab`: To access the current tab's content and capture screenshots
- `storage`: To persist per-site preferences and global settings
- `tabs`: To manage tabs for scheduled dark mode

### How It Works

1. **Content Script**: Runs on all pages and applies CSS filters based on selected preset
2. **Smart Inversion**: Uses customizable filters (Classic, Sepia, High Contrast) on the `<html>` element
3. **Brightness/Contrast**: Applies additional brightness and contrast adjustments to the filter
4. **Image Protection**: Applies reverse filter to `img`, `video`, and `picture` elements to maintain natural colors
5. **MutationObserver**: Watches for dynamically added media elements
6. **Storage**: Saves preferences per hostname using `chrome.storage.local`
7. **Background Script**: Handles scheduled dark mode activation and keyboard shortcuts
8. **Smart Detection**: Checks for native dark mode support using media queries and DOM inspection

## Troubleshooting

**Extension not working?**
- Make sure Developer mode is enabled
- Check `chrome://extensions/` for any error messages
- Reload the extension if needed

**Dark mode not persisting?**
- Check browser console for storage errors
- Verify the site allows storage (some sites block it)

**Images look inverted?**
- Hard refresh the page (Ctrl+Shift+R or Cmd+Shift+R)
- Check if images are loaded via CSS background-image (not protected)

## License

Free to use and modify.
