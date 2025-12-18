// Popup script for Screenshot OCR extension using OCR.space API

let currentScreenshot = null;

// Free OCR.space API key (rate limited but no signup needed)
const OCR_API_KEY = 'K87899142388957';
const OCR_API_URL = 'https://api.ocr.space/parse/image';

// Initialize when popup opens
document.addEventListener('DOMContentLoaded', async () => {
  // Check for existing screenshot
  await loadLastScreenshot();
  
  // Set up event listeners
  setupEventListeners();
});

// Load the last captured screenshot
async function loadLastScreenshot() {
  chrome.runtime.sendMessage({ action: 'getLastScreenshot' }, async (response) => {
    if (response && response.screenshot) {
      currentScreenshot = response.screenshot;
      showScreenshot(response.screenshot);
      await performOCR(response.screenshot);
    } else {
      showInstructions();
    }
  });
}

// Show instructions screen
function showInstructions() {
  document.getElementById('instructions').style.display = 'block';
  document.getElementById('content').style.display = 'none';
}

// Show screenshot and content area
function showScreenshot(screenshotUrl) {
  document.getElementById('instructions').style.display = 'none';
  document.getElementById('content').style.display = 'block';
  document.getElementById('screenshot').src = screenshotUrl;
}

// Perform OCR using OCR.space API
async function performOCR(imageData) {
  try {
    showStatus();
    updateStatus('Sending to OCR service...');
    
    console.log('Starting cloud OCR processing...');
    
    // Create form data
    const formData = new FormData();
    formData.append('base64Image', imageData);
    formData.append('apikey', OCR_API_KEY);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'true');
    formData.append('scale', 'true');
    formData.append('OCREngine', '2');
    
    updateStatus('Processing image...');
    
    const response = await fetch(OCR_API_URL, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    console.log('OCR response:', result);
    
    if (result.OCRExitCode !== 1) {
      throw new Error(result.ErrorMessage || 'OCR processing failed');
    }
    
    // Extract text from all parsed results
    const text = result.ParsedResults
      .map(r => r.ParsedText)
      .join('\\n')
      .trim();
    
    hideStatus();
    displayExtractedText(text || 'No text detected in image');
    
  } catch (error) {
    console.error('OCR Error:', error);
    updateStatus('Error: ' + error.message, true);
  }
}

// Display extracted text
function displayExtractedText(text) {
  const textarea = document.getElementById('extractedText');
  textarea.value = text;
  document.getElementById('copyBtn').disabled = false;
}

// Update status message
function updateStatus(message, isError = false) {
  const statusText = document.getElementById('statusText');
  statusText.textContent = message;
  if (isError) {
    statusText.style.color = '#ff6b6b';
  } else {
    statusText.style.color = 'white';
  }
}

// Show status indicator
function showStatus() {
  document.getElementById('status').classList.remove('hidden');
  document.getElementById('status').style.display = 'block';
}

// Hide status indicator
function hideStatus() {
  document.getElementById('status').classList.add('hidden');
  document.getElementById('status').style.display = 'none';
}

// Set up event listeners for buttons
function setupEventListeners() {
  // Copy button
  document.getElementById('copyBtn').addEventListener('click', () => {
    const text = document.getElementById('extractedText').value;
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('copyBtn');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<span class="icon">✓</span> Copied!';
      setTimeout(() => {
        btn.innerHTML = originalText;
      }, 2000);
    });
  });

  // New capture button
  document.getElementById('newCaptureBtn').addEventListener('click', () => {
    clearAll();
    showInstructions();
  });

  // Clear button
  document.getElementById('clearBtn').addEventListener('click', () => {
    clearAll();
    showInstructions();
  });
}

// Clear all data
function clearAll() {
  currentScreenshot = null;
  document.getElementById('extractedText').value = '';
  document.getElementById('copyBtn').disabled = true;
  
  chrome.runtime.sendMessage({ action: 'clearScreenshot' });
}

