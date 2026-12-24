export default {
  "slug": "game_ping_stability_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#server-select",
      "value": "use"
    },
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "Start Stability Test"
    }
  ],
  "output": "#main-status-badge",
  "waitMs": 900,
  "note": ""
} as const;
