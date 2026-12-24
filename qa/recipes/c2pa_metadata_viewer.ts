export default {
  "slug": "c2pa_metadata_viewer",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#c2pa-file-input",
      "accept": "image/jpeg,image/png,image/webp,image/avif,video/mp4"
    },
    {
      "type": "click",
      "selector": "#c2pa-browse-btn",
      "text": "Select Media File"
    }
  ],
  "output": "#c2pa-status-badge",
  "waitMs": 2500,
  "note": ""
} as const;
