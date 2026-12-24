export default {
  "slug": "web_bluetooth_scan",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#scan-btn",
      "text": "Initiate BLE Discovery"
    }
  ],
  "output": "#radar-status",
  "waitMs": 1500,
  "note": ""
} as const;
