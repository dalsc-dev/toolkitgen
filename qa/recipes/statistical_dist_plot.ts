export default {
  "slug": "statistical_dist_plot",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#param-1",
      "value": "0"
    },
    {
      "type": "fill",
      "selector": "#param-2",
      "value": "3"
    },
    {
      "type": "select",
      "selector": "#dist-type",
      "value": "binomial"
    }
  ],
  "output": "#plot-svg",
  "waitMs": 900,
  "note": ""
} as const;
