export default {
  "slug": "curl_to_fetch_axios",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#curl-input",
      "value": "sample 123"
    }
  ],
  "output": "#code-output",
  "waitMs": 900,
  "note": ""
} as const;
