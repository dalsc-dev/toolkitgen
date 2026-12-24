export default {
  "slug": "dead_pixel_strobe",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#strobe-speed",
      "value": "55"
    },
    {
      "type": "fill",
      "selector": "#box-size",
      "value": "225"
    },
    {
      "type": "click",
      "selector": "#box-btn",
      "text": "Deploy Targeted Box"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
