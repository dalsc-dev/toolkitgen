export default {
  "slug": "vibration_motor_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#custom-pattern",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "#stress-btn",
      "text": "Initialize Continuous Stress Cycle"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
