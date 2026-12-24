export default {
  "slug": "screen_pixel_ruler",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-sample-box",
      "text": "Measure Sample 240x120 Box"
    }
  ],
  "output": "#res-w",
  "waitMs": 400,
  "note": ""
} as const;
