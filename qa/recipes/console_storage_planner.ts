export default {
  "slug": "console_storage_planner",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#csp-custom-capacity",
      "value": "8025"
    },
    {
      "type": "fill",
      "selector": "#csp-new-game-size",
      "value": "501"
    },
    {
      "type": "select",
      "selector": "#csp-platform-select",
      "value": "ps5_slim"
    },
    {
      "type": "click",
      "selector": "#csp-add-game-btn",
      "text": "+ Add Title"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
