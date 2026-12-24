export default {
  "slug": "headphone_driver_rattle_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#test-volume",
      "value": "55"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"runTest('sweep')\"]",
      "text": "Frequency Sweep"
    }
  ],
  "output": "#status-badge",
  "waitMs": 900,
  "note": ""
} as const;
