export default {
  "slug": "gpu_thermal_throttling_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#intensity-slider",
      "value": "51"
    }
  ],
  "output": "#status-badge",
  "waitMs": 900,
  "note": ""
} as const;
