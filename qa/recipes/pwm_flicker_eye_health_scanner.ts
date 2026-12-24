export default {
  "slug": "pwm_flicker_eye_health_scanner",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-switch-cam",
      "text": "Flip Camera"
    }
  ],
  "output": "#analysis-canvas",
  "waitMs": 1500,
  "note": ""
} as const;
