export default {
  "slug": "webcam_hardware_fps_test",
  "tier": "A",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-snapshot",
      "text": "Capture Test Frame"
    }
  ],
  "output": "#metric-fps",
  "waitMs": 1500,
  "note": ""
} as const;
