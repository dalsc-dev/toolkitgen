export default {
  "slug": "browser_fingerprint_id",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#scan-btn",
      "text": "Analyze Hardware Signature"
    }
  ],
  "output": "#results-area",
  "waitMs": 900,
  "note": ""
} as const;
