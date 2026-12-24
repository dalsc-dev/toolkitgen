export default {
  "slug": "long_gaming_session_planner",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#lgp-duration-slider",
      "value": "5"
    }
  ],
  "output": "#timer-status",
  "waitMs": 900,
  "note": ""
} as const;
