export default {
  "slug": "option_strategy_builder",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#spot-price",
      "value": "10"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"addLeg()\"]",
      "text": "Add Leg"
    }
  ],
  "output": "#strategy-archetypes",
  "waitMs": 900,
  "note": ""
} as const;
