export default {
  "slug": "webhid_gamepad_diagnostics",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#gp-webhid-btn",
      "text": "Request Direct WebHID Access (Chromium)"
    }
  ],
  "output": "#gp-canvas-left",
  "waitMs": 1500,
  "note": ""
} as const;
