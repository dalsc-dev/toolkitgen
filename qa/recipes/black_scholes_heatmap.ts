export default {
  "slug": "black_scholes_heatmap",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#in-spot",
      "value": "10"
    },
    {
      "type": "fill",
      "selector": "#in-iv-slider",
      "value": "105"
    },
    {
      "type": "click",
      "selector": "#btn-call",
      "text": "Call"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
