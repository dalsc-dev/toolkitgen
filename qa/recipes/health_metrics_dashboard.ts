export default {
  "slug": "health_metrics_dashboard",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#sleep-target",
      "value": "8"
    },
    {
      "type": "fill",
      "selector": "#sleep-avg",
      "value": "8"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
