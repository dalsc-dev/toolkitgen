export default {
  "slug": "digital_dementia_risk_test",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#memory-start-btn",
      "text": "Start Memory Test"
    }
  ],
  "output": "#memory-level",
  "waitMs": 900,
  "note": ""
} as const;
