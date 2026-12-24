export default {
  "slug": "posture_guard_ai",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#cam-btn",
      "text": "Start Camera"
    }
  ],
  "output": "#status-text",
  "waitMs": 1500,
  "note": ""
} as const;
