// Content script that runs on YouTube pages
console.log('YouTube Summarizer content script loaded');

// Function to extract video information
function getVideoInfo() {
  const url = window.location.href;
  const videoId = new URLSearchParams(window.location.search).get('v');
  const title = document.querySelector('h1.ytd-video-primary-info-renderer')?.textContent?.trim() ||
                document.querySelector('h1 yt-formatted-string')?.textContent?.trim() ||
                document.title;

  return {
    url,
    videoId,
    title,
    timestamp: Date.now()
  };
}

// Function to extract video transcript/captions if available
function getVideoTranscript() {
  // This would need to be implemented to extract captions
  // For now, return a placeholder
  return "Transcript extraction not yet implemented";
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getVideoInfo') {
    const videoInfo = getVideoInfo();
    sendResponse(videoInfo);
  } else if (request.action === 'getTranscript') {
    const transcript = getVideoTranscript();
    sendResponse({ transcript });
  }
  return true; // Keep the messaging channel open for asynchronous response
});

// Detect when user navigates to a new video
let currentVideoId = null;

function checkForVideoChange() {
  const videoId = new URLSearchParams(window.location.search).get('v');
  if (videoId && videoId !== currentVideoId) {
    currentVideoId = videoId;
    console.log('New video detected:', videoId);
    // Could send message to popup or background script here
  }
}

// Watch for URL changes (YouTube is a SPA)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    checkForVideoChange();
  }
}).observe(document, { subtree: true, childList: true });

// Initial check
checkForVideoChange();
