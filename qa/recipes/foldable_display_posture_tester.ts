export default {
  "slug": "foldable_display_posture_tester",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-sim-flat",
      "text": "Flat (180&deg;)"
    }
  ],
  "output": "#val-touch-score",
  "waitMs": 900,
  "note": ""
} as const;
