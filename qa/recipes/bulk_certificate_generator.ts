export default {
  "slug": "bulk_certificate_generator",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#prop-text",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#prop-color",
      "value": "#3366cc"
    },
    {
      "type": "fill",
      "selector": "#prop-color-hex",
      "value": "sample 123"
    },
    {
      "type": "select",
      "selector": "#certType",
      "value": "participant"
    },
    {
      "type": "file",
      "selector": "#upload-base"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"openSignatureModal()\"]",
      "text": "Draw Electronic Signature"
    }
  ],
  "output": "#main-canvas",
  "waitMs": 2500,
  "note": ""
} as const;
