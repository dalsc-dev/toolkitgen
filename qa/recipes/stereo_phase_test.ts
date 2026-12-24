export default {
  "slug": "stereo_phase_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-in",
      "text": "In-Phase Normal Aligned Pulse"
    }
  ],
  "output": "#status-text",
  "waitMs": 900,
  "note": ""
} as const;
