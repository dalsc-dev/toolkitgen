export default {
  "slug": "ai_face_age_scanner",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#image-input",
      "accept": "image/*"
    }
  ],
  "output": "#status-text",
  "waitMs": 2500,
  "note": ""
} as const;
