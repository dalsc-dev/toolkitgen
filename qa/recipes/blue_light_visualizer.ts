export default {
  "slug": "blue_light_visualizer",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"startCamera()\"]",
      "text": "Activate Sensor"
    }
  ],
  "output": "#analysis-canvas",
  "waitMs": 1500,
  "note": ""
} as const;
