export default {
  "slug": "aes_gcm_vault_local",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#password",
      "value": "sample 123"
    },
    {
      "type": "file",
      "selector": "#file-input",
      "accept": ""
    },
    {
      "type": "click",
      "selector": "#action-btn",
      "text": "Execute Encryption"
    }
  ],
  "output": null,
  "waitMs": 2500,
  "note": ""
} as const;
