export default {
  "slug": "password_strength_visual_analyzer",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#password-input",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#gen-length-slider",
      "value": "36"
    },
    {
      "type": "click",
      "selector": "#generate-new-btn",
      "text": "Generate High-Entropy Credential"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
