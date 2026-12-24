export default {
  "slug": "logic_gate_simulator",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#custom-expression",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "#mode-2",
      "text": "2 Vars"
    }
  ],
  "output": "#output-node",
  "waitMs": 900,
  "note": ""
} as const;
