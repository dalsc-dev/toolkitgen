export default {
  "slug": "browser_history_analyzer",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#file-input"
    }
  ],
  "output": "#total-visits",
  "waitMs": 2500,
  "note": ""
} as const;
