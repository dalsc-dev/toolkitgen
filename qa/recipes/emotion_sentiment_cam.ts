export default {
  "slug": "emotion_sentiment_cam",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#image-input"
    }
  ],
  "output": "#status-text",
  "waitMs": 2500,
  "note": ""
} as const;
