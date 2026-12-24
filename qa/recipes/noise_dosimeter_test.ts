export default {
  "slug": "noise_dosimeter_test",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "INITIALIZE DOSIMETER"
    }
  ],
  "output": "#status-text",
  "waitMs": 1500,
  "note": ""
} as const;
