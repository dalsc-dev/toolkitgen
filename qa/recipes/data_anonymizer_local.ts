export default {
  "slug": "data_anonymizer_local",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#input-text",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"scrubData()\"]",
      "text": "Execute Redaction"
    }
  ],
  "output": "#output-text",
  "waitMs": 900,
  "note": ""
} as const;
