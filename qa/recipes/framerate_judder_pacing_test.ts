export default {
  "slug": "framerate_judder_pacing_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "check",
      "selector": "#calc-vrr-check"
    },
    {
      "type": "select",
      "selector": "#select-motion-speed",
      "value": "600"
    }
  ],
  "output": "#metric-fps",
  "waitMs": 900,
  "note": ""
} as const;
