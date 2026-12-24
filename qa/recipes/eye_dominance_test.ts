export default {
  "slug": "eye_dominance_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#ed-size",
      "value": "94"
    },
    {
      "type": "click",
      "selector": "#ed-mode-bullseye",
      "text": "Bullseye"
    }
  ],
  "output": "#ed-results",
  "waitMs": 900,
  "note": ""
} as const;
