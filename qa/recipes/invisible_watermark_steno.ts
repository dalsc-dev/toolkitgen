export default {
  "slug": "invisible_watermark_steno",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#payload-input",
      "value": "sample 123"
    },
    {
      "type": "file",
      "selector": "#file-input",
      "accept": "image/png, image/jpeg, image/webp"
    },
    {
      "type": "click",
      "selector": "#btn-embed",
      "text": "Embed Watermark"
    }
  ],
  "output": "#extract-status",
  "waitMs": 2500,
  "note": ""
} as const;
