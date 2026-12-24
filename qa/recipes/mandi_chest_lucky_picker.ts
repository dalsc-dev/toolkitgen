export default {
  "slug": "mandi_chest_lucky_picker",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-mode-bill",
      "text": "Pay Bill + Split"
    },
    {
      "type": "fill",
      "selector": "#bill-amount",
      "value": "100"
    },
    {
      "type": "click",
      "selector": "button[data-tip=\"15\"]",
      "text": "15%"
    },
    {
      "type": "click",
      "selector": "#spin-btn",
      "text": "Spin Wheel Now"
    }
  ],
  "output": "#tip-calculator",
  "waitMs": 500,
  "note": ""
} as const;
