export default {
  "slug": "usb_c_pd_negotiator_sniffer",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-demo",
      "text": "Run Simulated Handshake"
    }
  ],
  "output": "#status-badge",
  "waitMs": 1500,
  "note": ""
} as const;
