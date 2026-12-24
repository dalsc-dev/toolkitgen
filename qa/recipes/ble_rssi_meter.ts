export default {
  "slug": "ble_rssi_meter",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-scan",
      "text": "Start Search"
    }
  ],
  "output": "#rssi-readout",
  "waitMs": 1500,
  "note": ""
} as const;
