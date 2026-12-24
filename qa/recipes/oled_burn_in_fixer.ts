export default {
  "slug": "oled_burn_in_fixer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#duration",
      "value": "63"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"startScrubber()\"]",
      "text": "Execute Scrubber Protocol"
    }
  ],
  "output": "#noise-canvas",
  "waitMs": 900,
  "note": ""
} as const;
