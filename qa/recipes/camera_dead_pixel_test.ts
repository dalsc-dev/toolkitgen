export default {
  "slug": "camera_dead_pixel_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["canvas"],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-sample-sensor",
      "text": "Run Sample Sensor Frame"
    }
  ],
  "output": "#sensor-results-list",
  "waitMs": 500,
  "note": ""
} as const;
