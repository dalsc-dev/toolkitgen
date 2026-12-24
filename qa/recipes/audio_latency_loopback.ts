export default {
  "slug": "audio_latency_loopback",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#distance-cm",
      "value": "500"
    },
    {
      "type": "fill",
      "selector": "#threshold",
      "value": "0"
    },
    {
      "type": "select",
      "selector": "#ping-freq",
      "value": "1000"
    },
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "Fire Acoustic Pulse"
    }
  ],
  "output": "#status-text",
  "waitMs": 1500,
  "note": ""
} as const;
