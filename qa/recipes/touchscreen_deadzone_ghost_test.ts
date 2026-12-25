export default {
  "slug": "touchscreen_deadzone_ghost_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["pointer-events", "canvas"],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-launch-touch-grid",
      "text": "Launch Fullscreen Dead-Zone Grid"
    },
    {
      "type": "click",
      "selector": "#btn-exit-touch-grid",
      "text": "Exit & View Summary"
    }
  ],
  "output": "[data-testid='touchscreen-summary']",
  "waitMs": 400,
  "note": ""
} as const;
