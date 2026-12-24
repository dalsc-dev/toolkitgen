export default {
  "slug": "lufs_loudness_meter",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#file-input",
      "accept": "audio/*"
    }
  ],
  "output": "#results-panel",
  "waitMs": 2500,
  "note": ""
} as const;
