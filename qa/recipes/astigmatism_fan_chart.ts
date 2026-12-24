export default {
  "slug": "astigmatism_fan_chart",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#fanChart",
      "text": "Select a fan line"
    },
    {
      "type": "fill",
      "selector": "#thickness-slider",
      "value": "5"
    },
    {
      "type": "fill",
      "selector": "#confidence-slider",
      "value": "50"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"revealResults()\"]",
      "text": "Analyze Vision"
    }
  ],
  "output": "#results-panel",
  "waitMs": 900,
  "note": ""
} as const;
