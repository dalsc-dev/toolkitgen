export default {
  "slug": "haptic_rhythm_designer",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#pattern-input",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"playCustom()\"]",
      "text": "Run"
    }
  ],
  "output": "#status-text",
  "waitMs": 1500,
  "note": ""
} as const;
