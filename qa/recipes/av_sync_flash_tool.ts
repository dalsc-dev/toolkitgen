export default {
  "slug": "av_sync_flash_tool",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#interval",
      "value": "1000"
    },
    {
      "type": "click",
      "selector": "#sync-btn",
      "text": "Initialize Calibration"
    }
  ],
  "output": "#status-light",
  "waitMs": 900,
  "note": ""
} as const;
