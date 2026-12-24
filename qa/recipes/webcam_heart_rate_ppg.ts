export default {
  "slug": "webcam_heart_rate_ppg",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"startCamera()\"]",
      "text": "Enable Camera"
    }
  ],
  "output": "#heart-rate-display",
  "waitMs": 1500,
  "note": ""
} as const;
