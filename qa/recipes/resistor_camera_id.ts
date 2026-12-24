export default {
  "slug": "resistor_camera_id",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#sel-band1",
      "value": "1"
    },
    {
      "type": "click",
      "selector": "#cam-btn",
      "text": "Start Camera"
    }
  ],
  "output": "#result-ohm",
  "waitMs": 1500,
  "note": ""
} as const;
