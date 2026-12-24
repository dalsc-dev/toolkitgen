export default {
  "slug": "display_color_gamut_visualizer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#monitor-type",
      "value": "standard-ips"
    }
  ],
  "output": "#coverage-results",
  "waitMs": 900,
  "note": ""
} as const;
