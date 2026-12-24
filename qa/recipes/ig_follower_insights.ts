export default {
  "slug": "ig_follower_insights",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#file-zip",
      "accept": ".zip"
    }
  ],
  "output": "#status-zip",
  "waitMs": 2500,
  "note": ""
} as const;
