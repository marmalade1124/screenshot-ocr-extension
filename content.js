// Content script for region selection overlay

let isSelecting = false;
let startX, startY, endX, endY;
let overlay, selectionBox, instructionText;

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startSelection') {
    initializeSelectionMode();
    sendResponse({ success: true });
  }
  return true;
});

// Initialize the selection overlay
function initializeSelectionMode() {
  // Remove existing overlay if any
  cleanupOverlay();
  
  // Create overlay
  overlay = document.createElement('div');
  overlay.id = 'screenshot-ocr-overlay';
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 2147483647;
    cursor: crosshair;
  `;
  
  // Create selection box
  selectionBox = document.createElement('div');
  selectionBox.id = 'screenshot-ocr-selection';
  selectionBox.style.cssText = `
    position: fixed;
    border: 2px solid #667eea;
    background: rgba(102, 126, 234, 0.1);
    box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5);
    display: none;
    z-index: 2147483648;
    pointer-events: none;
  `;
  
  // Create instruction text
  instructionText = document.createElement('div');
  instructionText.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(102, 126, 234, 0.95);
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    font-family: 'Segoe UI', sans-serif;
    font-size: 14px;
    font-weight: 600;
    z-index: 2147483649;
    pointer-events: none;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  `;
  instructionText.textContent = 'Drag to select area • ESC to cancel';
  
  document.body.appendChild(overlay);
  document.body.appendChild(selectionBox);
  document.body.appendChild(instructionText);
  
  // Add event listeners
  overlay.addEventListener('mousedown', startSelection);
  overlay.addEventListener('mousemove', updateSelection);
  overlay.addEventListener('mouseup', endSelection);
  document.addEventListener('keydown', handleEscape);
}

// Start selection
function startSelection(e) {
  isSelecting = true;
  startX = e.clientX;
  startY = e.clientY;
  selectionBox.style.display = 'block';
}

// Update selection box
function updateSelection(e) {
  if (!isSelecting) return;
  
  endX = e.clientX;
  endY = e.clientY;
  
  const left = Math.min(startX, endX);
  const top = Math.min(startY, endY);
  const width = Math.abs(endX - startX);
  const height = Math.abs(endY - startY);
  
  selectionBox.style.left = left + 'px';
  selectionBox.style.top = top + 'px';
  selectionBox.style.width = width + 'px';
  selectionBox.style.height = height + 'px';
}

// End selection and capture
async function endSelection(e) {
  if (!isSelecting) return;
  
  isSelecting = false;
  endX = e.clientX;
  endY = e.clientY;
  
  const left = Math.min(startX, endX);
  const top = Math.min(startY, endY);
  const width = Math.abs(endX - startX);
  const height = Math.abs(endY - startY);
  
  // Minimum selection size
  if (width < 10 || height < 10) {
    cleanupOverlay();
    return;
  }
  
  // Calculate coordinates relative to viewport
  const selection = {
    x: left,
    y: top,
    width: width,
    height: height,
    devicePixelRatio: window.devicePixelRatio || 1
  };
  
  // Clean up overlay
  cleanupOverlay();
  
  // Send selection to background script
  chrome.runtime.sendMessage({
    action: 'captureRegion',
    selection: selection
  });
}

// Handle ESC key to cancel
function handleEscape(e) {
  if (e.key === 'Escape') {
    cleanupOverlay();
  }
}

// Clean up overlay elements
function cleanupOverlay() {
  if (overlay) {
    overlay.removeEventListener('mousedown', startSelection);
    overlay.removeEventListener('mousemove', updateSelection);
    overlay.removeEventListener('mouseup', endSelection);
    overlay.remove();
  }
  if (selectionBox) selectionBox.remove();
  if (instructionText) instructionText.remove();
  document.removeEventListener('keydown', handleEscape);
  
  overlay = null;
  selectionBox = null;
  instructionText = null;
  isSelecting = false;
}
