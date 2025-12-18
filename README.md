# Screenshot OCR Extension - Cloud Version

A Chrome extension that captures browser regions using **Ctrl+Shift+S** and extracts text using cloud OCR.

## Features

- 📸 **Region Selection** - Windows Snipping Tool-like interface: drag to select specific area
- ⌨️ **Quick Shortcut** - Press Ctrl+Shift+X (or Cmd+Shift+X on Mac) to start capture
- ☁️ **Cloud OCR** - Uses OCR.space API for reliable text extraction
- 📋 **Easy Copy** - One-click to copy extracted text to clipboard
- 🎨 **Modern UI** - Clean, minimal dark interface
- 🎯 **Precise Capture** - Only captures the exact region you select
- 🌐 **No Local Setup** - No large library files, works immediately
- 🦁 **Brave Compatible** - Works on Chrome, Brave, Edge, and other Chromium browsers

## Installation

1. **Open Chrome/Brave** and navigate to `chrome://extensions/` (or `brave://extensions/`)
2. **Enable Developer Mode** - Toggle the switch in the top right corner
3. **Click "Load unpacked"** - Button appears in the top left
4. **Select the extension folder** - Choose `screenshot-ocr-extension` folder
5. **Done!** - The extension icon should appear in your toolbar

## Usage

### Capturing Screenshots

1. Navigate to any webpage with text
2. Press **Ctrl+Shift+X** (Windows/Linux) or **Cmd+Shift+X** (Mac)
3. **Drag to select the region** you want to capture (like Windows Snipping Tool)
4. Release to capture the selected region
5. Press **ESC** to cancel if needed
6. Click the extension icon to see extracted text

### OCR Processing

- The selected region is sent to OCR.space API
- Processing takes 2-5 seconds depending on image size
- Extracted text appears automatically in the popup
- Click **Copy** to copy text to clipboard

## Important Notes

> [!IMPORTANT] > **Internet Connection Required**
> This extension uses OCR.space cloud API, so an active internet connection is needed.

> [!NOTE] > **Free API Usage**
> Using a free OCR.space API key with rate limits:
>
> - 500 requests per day
> - Shared across all users of this extension
> - For personal use, consider getting your own free API key at https://ocr.space/ocrapi

## Customizing API Key

To use your own OCR.space API key:

1. Get a free API key from https://ocr.space/ocrapi
2. Open `popup.js`
3. Replace the `OCR_API_KEY` value on line 6
4. Reload the extension

## Keyboard Shortcut

**Default:** `Ctrl+Shift+X` (Windows/Linux) or `Cmd+Shift+X` (Mac)

> **Note:** Changed from `Ctrl+Shift+S` to avoid conflicts with Brave's built-in screenshot tool.

**To customize:**

1. Go to `chrome://extensions/shortcuts` (or `brave://extensions/shortcuts`)
2. Find "Screenshot OCR"
3. Click the pencil icon ✏️
4. Press your preferred key combination

## File Structure

```
screenshot-ocr-extension/
├── manifest.json       # Extension configuration
├── background.js       # Screenshot capture & cropping
├── content.js         # Region selection overlay
├── popup.html         # Extension popup interface
├── popup.css          # Styling
├── popup.js           # OCR API integration
├── README.md          # This file
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Tips for Best Results

💡 **High Contrast Text** - Black text on white background works best  
💡 **Clear Fonts** - Avoid very small or stylized fonts  
💡 **Select Tightly** - Crop closely around text for better accuracy  
💡 **Good Lighting** - Ensure text is clearly visible

## Troubleshooting

**"Error: HTTP error! status: 403"**

- The free API key rate limit may be exceeded
- Wait a few minutes or get your own free API key

**No text detected**

- Ensure the text has good contrast
- Try selecting a smaller, clearer region
- Check that text is not too small

**Extension not loading**

- Make sure Developer Mode is enabled in chrome://extensions/
- Try reloading the extension

## Privacy

- Screenshots are sent to OCR.space API for processing
- No data is stored by this extension
- OCR.space privacy policy: https://ocr.space/privacypolicy
