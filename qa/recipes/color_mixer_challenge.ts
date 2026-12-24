export default {
  "slug": "color_mixer_challenge",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#slider-c",
      "value": "50"
    },
    {
      "type": "fill",
      "selector": "#slider-m",
      "value": "50"
    },
    {
      "type": "click",
      "selector": "#btn-submit",
      "text": "Reveal Match Score"
    }
  ],
  "output": "#result-overlay",
  "waitMs": 900,
  "note": ""
} as const;
