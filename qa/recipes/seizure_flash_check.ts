export default {
  "slug": "seizure_flash_check",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#scan-btn",
      "text": "Initialize Simulation"
    }
  ],
  "output": "#risk-status",
  "waitMs": 500,
  "note": ""
} as const;
