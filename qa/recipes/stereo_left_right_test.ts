export default {
  "slug": "stereo_left_right_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#pan-slider",
      "value": "0"
    },
    {
      "type": "fill",
      "selector": "#haas-slider",
      "value": "15"
    },
    {
      "type": "click",
      "selector": "#btn-left",
      "text": "Left Only"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
