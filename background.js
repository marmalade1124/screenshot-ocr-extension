// Background service worker for Screenshot OCR extension

let lastScreenshot = null;

// Listen for keyboard shortcut command
chrome.commands.onCommand.addListener((command) => {
  if (command === 'capture-screenshot') {
    initiateCapture();
  }
});

// Initiate capture process by injecting content script
async function initiateCapture() {
  try {
    // Get the active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      console.error('No active tab found');
      return;
    }

    // Inject content script if not already injected
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
    } catch (err) {
      // Script might already be injected, that's okay
      console.log('Script injection:', err.message);
    }

    // Send message to content script to start selection
    chrome.tabs.sendMessage(tab.id, { action: 'startSelection' });
    
  } catch (error) {
    console.error('Error initiating capture:', error);
  }
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureRegion') {
    captureAndCropRegion(sender.tab.id, request.selection);
    sendResponse({ success: true });
  }
  
  if (request.action === 'getLastScreenshot') {
    chrome.storage.local.get(['lastScreenshot', 'captureTime'], (result) => {
      sendResponse({ 
        screenshot: result.lastScreenshot,
        captureTime: result.captureTime
      });
    });
    return true;
  }
  
  if (request.action === 'clearScreenshot') {
    chrome.storage.local.remove(['lastScreenshot', 'captureTime']);
    chrome.action.setBadgeText({ text: '' });
    sendResponse({ success: true });
    return true;
  }
});

// Capture full screenshot and crop to selected region
async function captureAndCropRegion(tabId, selection) {
  try {
    // Capture the full visible tab
    const screenshotUrl = await chrome.tabs.captureVisibleTab(null, {
      format: 'png'
    });

    // Crop the image to the selected region
    const croppedImage = await cropImage(screenshotUrl, selection);

    // Store the cropped screenshot
    lastScreenshot = croppedImage;

    await chrome.storage.local.set({ 
      lastScreenshot: croppedImage,
      captureTime: Date.now()
    });

    // Create a notification badge
    chrome.action.setBadgeText({ text: '1' });
    chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });
    
    console.log('Region captured and cropped successfully');
    
  } catch (error) {
    console.error('Error capturing region:', error);
  }
}

// Crop image to selected region using canvas
async function cropImage(imageDataUrl, selection) {
  try {
    // Convert data URL to blob
    const response = await fetch(imageDataUrl);
    const blob = await response.blob();
    
    // Create ImageBitmap (works in service workers)
    const imageBitmap = await createImageBitmap(blob);
    
    const canvas = new OffscreenCanvas(
      selection.width * selection.devicePixelRatio, 
      selection.height * selection.devicePixelRatio
    );
    const ctx = canvas.getContext('2d');
    
    // Draw the cropped portion
    ctx.drawImage(
      imageBitmap,
      selection.x * selection.devicePixelRatio,
      selection.y * selection.devicePixelRatio,
      selection.width * selection.devicePixelRatio,
      selection.height * selection.devicePixelRatio,
      0,
      0,
      selection.width * selection.devicePixelRatio,
      selection.height * selection.devicePixelRatio
    );
    
    // Convert canvas to blob then to data URL
    const croppedBlob = await canvas.convertToBlob({ type: 'image/png' });
    
    // Convert blob to data URL
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(croppedBlob);
    });
  } catch (error) {
    console.error('Error cropping image:', error);
    throw error;
  }
}

// Clear badge when popup is opened
chrome.action.onClicked.addListener(() => {
  chrome.action.setBadgeText({ text: '' });
});

