export default {
  "slug": "ring_size_calibrator",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#ring-slider",
      "value": "200"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"toggleCalibration()\"]",
      "text": "Calibrate Screen"
    }
  ],
  "output": "#diameter-readout",
  "waitMs": 900,
  "note": ""
} as const;
