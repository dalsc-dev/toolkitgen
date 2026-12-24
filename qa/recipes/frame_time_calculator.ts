export default {
  "slug": "frame_time_calculator",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#ftc-raw-input",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#ftc-fps-input",
      "value": "501"
    },
    {
      "type": "fill",
      "selector": "#ftc-ms-input",
      "value": "500"
    },
    {
      "type": "click",
      "selector": "#ftc-calc-btn",
      "text": "Calculate Pacing"
    }
  ],
  "output": "#ftc-graph-canvas",
  "waitMs": 900,
  "note": ""
} as const;
