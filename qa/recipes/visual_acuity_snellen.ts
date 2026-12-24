export default {
  "slug": "visual_acuity_snellen",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#cal-slider",
      "value": "420"
    },
    {
      "type": "select",
      "selector": "#distance-select",
      "value": "6"
    },
    {
      "type": "click",
      "selector": "#exam-btn",
      "text": "Run Quick Vision Check"
    }
  ],
  "output": "#results-grid",
  "waitMs": 500,
  "note": ""
} as const;
