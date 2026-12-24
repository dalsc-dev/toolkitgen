export default {
  "slug": "game_download_time_calculator",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#dl-size-input",
      "value": "500"
    },
    {
      "type": "fill",
      "selector": "#dl-speed-input",
      "value": "5001"
    }
  ],
  "output": "#res-transfer-rate",
  "waitMs": 900,
  "note": ""
} as const;
