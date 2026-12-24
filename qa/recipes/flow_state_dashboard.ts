export default {
  "slug": "flow_state_dashboard",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#volume-slider",
      "value": "1"
    },
    {
      "type": "fill",
      "selector": "#task-input",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "Initialize"
    }
  ],
  "output": "#audio-status",
  "waitMs": 900,
  "note": ""
} as const;
