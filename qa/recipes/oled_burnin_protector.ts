export default {
  "slug": "oled_burnin_protector",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#ire-slider",
      "value": "13"
    },
    {
      "type": "click",
      "selector": "#btn-autorun",
      "text": "Start Sequence"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
