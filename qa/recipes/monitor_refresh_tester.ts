export default {
  "slug": "monitor_refresh_tester",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#spd-4",
      "text": "Standard"
    }
  ],
  "output": "#sync-status",
  "waitMs": 900,
  "note": ""
} as const;
