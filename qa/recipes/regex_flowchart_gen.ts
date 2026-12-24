export default {
  "slug": "regex_flowchart_gen",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#regex-input",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"clearInput()\"]",
      "text": "Emergency Purge Buffer"
    }
  ],
  "output": "#canvas",
  "waitMs": 900,
  "note": ""
} as const;
