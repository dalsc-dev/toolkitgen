export default {
  "slug": "google_takeout_visualizer",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#file-input",
      "accept": ".json"
    }
  ],
  "output": null,
  "waitMs": 2500,
  "note": ""
} as const;
