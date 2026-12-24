export default {
  "slug": "finance_suite_local",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#ci-principal",
      "value": "10"
    },
    {
      "type": "fill",
      "selector": "#ci-monthly",
      "value": "10"
    },
    {
      "type": "select",
      "selector": "#em-target-months",
      "value": "6"
    }
  ],
  "output": "#ci-rate",
  "waitMs": 900,
  "note": ""
} as const;
