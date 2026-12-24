export default {
  "slug": "exposure_triangle_sim",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "check",
      "selector": "#exp-ev-lock"
    },
    {
      "type": "fill",
      "selector": "#exp-ambient",
      "value": "6"
    },
    {
      "type": "select",
      "selector": "#exp-nd",
      "value": "1"
    }
  ],
  "output": "#exp-nd-result",
  "waitMs": 900,
  "note": ""
} as const;
