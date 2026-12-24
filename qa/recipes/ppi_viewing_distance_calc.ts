export default {
  "slug": "ppi_viewing_distance_calc",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#ppi-w",
      "value": "7840"
    },
    {
      "type": "fill",
      "selector": "#ppi-h",
      "value": "4440"
    }
  ],
  "output": "#ppi-verdict",
  "waitMs": 900,
  "note": ""
} as const;
