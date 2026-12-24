export default {
  "slug": "passkey_webauthn_inspector",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#pk-authdata-in",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "#pk-test-btn",
      "text": "Test Local Passkey Ceremony"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
