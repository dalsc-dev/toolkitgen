export default {
  "slug": "duochrome_vision_balance",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#distance-select",
      "value": "4"
    },
    {
      "type": "click",
      "selector": "#btn-green",
      "text": "Green Clearer"
    }
  ],
  "output": "#results-panel",
  "waitMs": 900,
  "note": ""
} as const;
