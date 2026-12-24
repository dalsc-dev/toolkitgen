export default {
  "slug": "monitor_backlight_bleed",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"startTest(false)\"]",
      "text": "Execute Pure Void"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
