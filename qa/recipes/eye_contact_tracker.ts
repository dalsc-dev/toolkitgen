export default {
  "slug": "eye_contact_tracker",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"startWebcam()\"]",
      "text": "Enable Camera"
    }
  ],
  "output": "#status-text",
  "waitMs": 1500,
  "note": ""
} as const;
