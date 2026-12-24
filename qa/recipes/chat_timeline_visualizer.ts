export default {
  "slug": "chat_timeline_visualizer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#file-input",
      "accept": ".txt"
    }
  ],
  "output": "#total-msgs",
  "waitMs": 2500,
  "note": ""
} as const;
