export default {
  "slug": "lut_previewer_webgl",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#img-upload",
      "accept": "image/*"
    }
  ],
  "output": "#preview-canvas",
  "waitMs": 2500,
  "note": ""
} as const;
