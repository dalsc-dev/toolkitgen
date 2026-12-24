export default {
  "slug": "mic_spectrum_analyzer",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#smoothing",
      "value": "0"
    },
    {
      "type": "check",
      "selector": "#log-scale"
    },
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "Initialize Hardware Audit"
    }
  ],
  "output": "#spectrum-canvas",
  "waitMs": 1500,
  "note": ""
} as const;
