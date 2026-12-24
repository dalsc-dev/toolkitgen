export default {
  "slug": "exif_data_scrubber",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#file-input",
      "accept": "image/jpeg, image/png, image/webp"
    }
  ],
  "output": "#img-preview",
  "waitMs": 2500,
  "note": ""
} as const;
