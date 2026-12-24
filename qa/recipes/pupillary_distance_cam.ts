export default {
  "slug": "pupillary_distance_cam",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#distance-slider",
      "value": "55"
    },
    {
      "type": "select",
      "selector": "#lang-selector",
      "value": "es"
    },
    {
      "type": "click",
      "selector": "#btn-start",
      "text": "Start Camera"
    }
  ],
  "output": "#result-display-total",
  "waitMs": 1500,
  "note": ""
} as const;
