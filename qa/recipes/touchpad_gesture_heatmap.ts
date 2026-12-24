export default {
  "slug": "touchpad_gesture_heatmap",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-demo-sweep",
      "text": "Run Calibration Sweep"
    }
  ],
  "output": "#coordinate-readout",
  "waitMs": 400,
  "note": ""
} as const;
