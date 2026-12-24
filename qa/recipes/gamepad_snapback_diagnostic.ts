export default {
  "slug": "gamepad_snapback_diagnostic",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-left",
      "text": "Left Stick (L3)"
    }
  ],
  "output": "#stick-canvas",
  "waitMs": 1500,
  "note": ""
} as const;
