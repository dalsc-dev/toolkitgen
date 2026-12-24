export default {
  "slug": "wifi_speed_stability",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "Initialize Analysis"
    }
  ],
  "output": "#chart-status",
  "waitMs": 900,
  "note": ""
} as const;
