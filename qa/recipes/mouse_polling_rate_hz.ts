export default {
  "slug": "mouse_polling_rate_hz",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#select-target-hz",
      "value": "250"
    },
    {
      "type": "click",
      "selector": "#btn-conn-wired",
      "text": "Wired USB"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
