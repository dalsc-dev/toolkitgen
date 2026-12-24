export default {
  "slug": "ai_api_cost_comparator",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#aic-in-tok",
      "value": "500005"
    },
    {
      "type": "fill",
      "selector": "#aic-out-tok",
      "value": "100005"
    }
  ],
  "output": "#aic-total-tok",
  "waitMs": 900,
  "note": ""
} as const;
