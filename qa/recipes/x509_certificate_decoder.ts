export default {
  "slug": "x509_certificate_decoder",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#x509-pem-input",
      "value": "sample 123"
    },
    {
      "type": "file",
      "selector": "#x509-file-input",
      "accept": ".crt,.pem,.cer"
    },
    {
      "type": "click",
      "selector": "#x509-decode-btn",
      "text": "Decode Certificate"
    }
  ],
  "output": "#x509-status-badge",
  "waitMs": 2500,
  "note": ""
} as const;
