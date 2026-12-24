export default {
  "slug": "sensor_dust_visualizer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#img-input",
      "accept": "image/*"
    }
  ],
  "output": "#output-canvas",
  "waitMs": 2500,
  "note": ""
} as const;
