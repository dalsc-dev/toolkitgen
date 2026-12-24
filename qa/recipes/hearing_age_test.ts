export default {
  "slug": "hearing_age_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#freq-slider",
      "value": "14000"
    },
    {
      "type": "click",
      "selector": "#play-btn",
      "text": "Initialize Audio Sweep"
    }
  ],
  "output": "#status-text",
  "waitMs": 900,
  "note": ""
} as const;
