export default {
  "slug": "gamepad_drift_circularity_tester",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["gamepad", "webhid", "canvas"],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-gp-demo",
      "text": "Load Sample Trace"
    }
  ],
  "output": "[data-testid='gamepad-metrics']",
  "waitMs": 400,
  "note": ""
} as const;
