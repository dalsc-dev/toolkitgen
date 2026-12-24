export default {
  "slug": "iv_drip_rate_tapper",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#volume",
      "value": "10"
    },
    {
      "type": "fill",
      "selector": "#hours",
      "value": "10"
    },
    {
      "type": "select",
      "selector": "#drop-factor",
      "value": "15"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
