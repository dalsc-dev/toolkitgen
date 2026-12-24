export default {
  "slug": "bionic_reading_engine",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#raw-input",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#fixation-slider",
      "value": "3"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"setFont(\"]",
      "text": "Sans"
    }
  ],
  "output": "#step-4-output",
  "waitMs": 900,
  "note": ""
} as const;
