export default {
  "slug": "offline_qr_airgap",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#data-input",
      "value": "sample 123"
    },
    {
      "type": "file",
      "selector": "#file-input",
      "accept": ""
    },
    {
      "type": "click",
      "selector": "#play-pause-btn",
      "text": ""
    }
  ],
  "output": "#file-status",
  "waitMs": 2500,
  "note": ""
} as const;
