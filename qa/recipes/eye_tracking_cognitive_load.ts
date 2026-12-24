export default {
  "slug": "eye_tracking_cognitive_load",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"startTracking()\"]",
      "text": "Start Tracking"
    }
  ],
  "output": "#metrics-dashboard",
  "waitMs": 1500,
  "note": ""
} as const;
