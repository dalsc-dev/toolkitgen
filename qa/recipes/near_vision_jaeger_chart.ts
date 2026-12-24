export default {
  "slug": "near_vision_jaeger_chart",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#jg-slider",
      "value": "360"
    },
    {
      "type": "click",
      "selector": "#jg-eye-both",
      "text": "Both Eyes"
    }
  ],
  "output": "#jg-summary",
  "waitMs": 900,
  "note": ""
} as const;
