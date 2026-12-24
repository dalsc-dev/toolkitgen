export default {
  "slug": "wrist_watch_visualizer",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#calibration-slider",
      "value": "420"
    },
    {
      "type": "fill",
      "selector": "#in-wrist",
      "value": "18"
    },
    {
      "type": "select",
      "selector": "#in-unit",
      "value": "cm"
    },
    {
      "type": "click",
      "selector": "button[data-watch=\"38\"]",
      "text": "Apple Watch Sm (38mm)"
    }
  ],
  "output": "#canvas-container",
  "waitMs": 500,
  "note": ""
} as const;
