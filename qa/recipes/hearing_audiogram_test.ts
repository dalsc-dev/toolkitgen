export default {
  "slug": "hearing_audiogram_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#vol-slider",
      "value": "40"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"playReference()\"]",
      "text": "Play Reference Noise"
    }
  ],
  "output": "#1-calibrate-reference-volume",
  "waitMs": 900,
  "note": ""
} as const;
