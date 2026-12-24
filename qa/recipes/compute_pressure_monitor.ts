export default {
  "slug": "compute_pressure_monitor",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#cp-stress-btn",
      "text": "Run Diagnostic Workload"
    }
  ],
  "output": "#cp-compat-status",
  "waitMs": 900,
  "note": ""
} as const;
