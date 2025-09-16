import React, { useState, useEffect } from 'react';

const Popup = () => {
  const [videoInfo, setVideoInfo] = useState(null);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get current tab and video information
    getCurrentVideoInfo();
  }, []);

  const getCurrentVideoInfo = async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url.includes('youtube.com/watch')) {
        setError('Please navigate to a YouTube video page');
        return;
      }

      const response = await chrome.tabs.sendMessage(tab.id, { action: 'getVideoInfo' });
      setVideoInfo(response);
    } catch (err) {
      setError('Failed to get video information');
      console.error(err);
    }
  };

  const summarizeVideo = async () => {
    if (!videoInfo) return;

    setLoading(true);
    setError('');
    
    try {
      // Get the active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      // Get transcript from content script
      const transcriptResponse = await chrome.tabs.sendMessage(tab.id, { action: 'getTranscript' });
      
      // For now, create a mock summary
      // In a real implementation, you would send this to an AI service
      const mockSummary = `Summary of "${videoInfo.title}":

This video covers the main topics and key points. The content discusses various aspects of the subject matter with detailed explanations and examples.

Key Points:
• Important concept #1
• Main idea #2
• Significant detail #3

The video provides valuable insights and practical information for viewers interested in this topic.`;

      setSummary(mockSummary);
    } catch (err) {
      setError('Failed to generate summary');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="popup-container">
      <div className="header">
        <h1>YouTube Summarizer</h1>
      </div>

      {error && (
        <div className="error">
          <p>{error}</p>
        </div>
      )}

      {videoInfo && (
        <div className="video-info">
          <h3>Current Video:</h3>
          <p className="video-title">{videoInfo.title}</p>
          <p className="video-id">ID: {videoInfo.videoId}</p>
        </div>
      )}

      <div className="actions">
        {videoInfo && !summary && (
          <button 
            onClick={summarizeVideo} 
            disabled={loading}
            className="summarize-btn"
          >
            {loading ? 'Generating Summary...' : 'Summarize Video'}
          </button>
        )}
      </div>

      {summary && (
        <div className="summary">
          <h3>Summary:</h3>
          <div className="summary-content">
            {summary.split('\n').map((line, index) => (
              <p key={index}>{line}</p>
            ))}
          </div>
          <button 
            onClick={() => setSummary('')}
            className="new-summary-btn"
          >
            Generate New Summary
          </button>
        </div>
      )}

      {!videoInfo && !error && (
        <div className="loading">
          <p>Loading video information...</p>
        </div>
      )}
    </div>
  );
};

export default Popup;
