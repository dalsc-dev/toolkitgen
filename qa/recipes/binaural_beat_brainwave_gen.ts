export default {
  "slug": "binaural_beat_brainwave_gen",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#baseFreq",
      "value": "300"
    },
    {
      "type": "fill",
      "selector": "#beatFreq",
      "value": "21"
    },
    {
      "type": "click",
      "selector": "#playBtn",
      "text": "Start Session"
    }
  ],
  "output": "#status-indicator",
  "waitMs": 900,
  "note": ""
} as const;
